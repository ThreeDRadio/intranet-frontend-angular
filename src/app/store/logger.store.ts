import { computed, inject } from "@angular/core";
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from "@ngrx/signals";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { tapResponse } from "@ngrx/operators";
import { PlaylistService } from "../services/playlist.service";
import { NewPlaylist, Playlist } from "../models/playlist";
import { Show } from "../models/show";
import { ShowService, Statistic, TopArtist } from "../services/show.service";
import {
  catchError,
  concatMap,
  EMPTY,
  exhaustMap,
  filter,
  finalize,
  forkJoin,
  mergeMap,
  pipe,
  switchMap,
  tap,
} from "rxjs";
import { PlaylistEntry } from "../models/playlist-entry";

type PlaylistSubmissionState =
  | undefined
  | {
      success: boolean | undefined;
      statusCode: number | undefined;
      state: "in-progress" | "created" | "failed" | "updated";
      id: number | undefined;
    };

type ShowStatisticsState =
  | undefined
  | {
      isLoading: boolean;
      topArtists?: TopArtist[];
      statistics?: Statistic[];
    };

type LoggerState = {
  isLoading: boolean;
  // Submission state
  playlistSubmission: PlaylistSubmissionState;
  // Stats state for individual show
  showStats: ShowStatisticsState;
  // Internal state
  shows: Show[];
  playlists: Playlist[];
  playlistEntries: PlaylistEntry[];
};

export const initialState: LoggerState = {
  isLoading: false,
  playlistSubmission: undefined,
  showStats: undefined,
  shows: [],
  playlists: [],
  playlistEntries: [],
};

export const LoggerStore = signalStore(
  { providedIn: "root" },
  withState(initialState),
  withComputed((store) => ({
    playlistsByDate: computed(() => {
      const uniqueDates = Array.from(
        new Set(store.playlists().map((p) => p.date)),
      );
      return uniqueDates.map((date) => ({
        date,
        playlists: store.playlists().filter((p) => p.date === date),
      }));
    }),
    playlistById: computed(() => (id: number) => {
      return store.playlists().find((p) => p.id === id);
    }),
    playlistEntriesById: computed(() => (id: number) => {
      return store.playlistEntries().filter((pe) => pe.playlist === id);
    }),
    showById: computed(() => (id: number) => {
      return store.shows().find((s) => s.id === id);
    }),
    playlistsByShow: computed(() => (id: number) => {
      return store.playlists().filter((p) => p.show === id);
    }),
    statsByShow: computed(() => (id: number) => {
      return store.showStats();
    }),
  })),
  withMethods(
    (
      store,
      playlistService = inject(PlaylistService),
      showService = inject(ShowService),
    ) => ({
      fetchAllShows: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { isLoading: true })),
          exhaustMap(() =>
            showService.getAllShows().pipe(
              tapResponse({
                next: (shows) => patchState(store, { shows }),
                error: (err) => patchState(store, { shows: [] }),
                finalize: () => patchState(store, { isLoading: false }),
              }),
            ),
          ),
        ),
      ),

      fetchPlaylists: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { isLoading: true })),
          switchMap((page) =>
            playlistService.getPlaylistPage(page).pipe(
              switchMap((playlists) => {
                let unique = [...new Set(playlists.map((p) => p.show))];
                return showService.getShows(unique).pipe(
                  tap((shows) => {
                    patchState(store, { playlists, shows });
                  }),
                  catchError((err) => {
                    patchState(store, { playlists: [], shows: [] });
                    return EMPTY;
                  }),
                );
              }),
              catchError((err) => {
                patchState(store, { playlists: [] });
                return EMPTY;
              }),
              finalize(() => patchState(store, { isLoading: false })),
            ),
          ),
        ),
      ),

      fetchShow: rxMethod<number>(
        pipe(
          filter((showId) => !store.shows().some((s) => s.id === showId)),
          tap(() => patchState(store, { isLoading: true })),
          switchMap((showId) => {
            return showService.getShow(showId).pipe(
              tap((show) => {
                patchState(store, (state) => ({
                  shows: [...state.shows, show],
                }));
              }),
              catchError((err) => {
                return EMPTY;
              }),
              finalize(() => patchState(store, { isLoading: false })),
            );
          }),
        ),
      ),

      fetchPlaylistsForShow: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { isLoading: true })),
          switchMap((showId) =>
            playlistService.getPlaylistsForShow(showId).pipe(
              tap((playlists) => {
                patchState(store, { playlists });
              }),
              catchError((err) => {
                patchState(store, { playlists: [] });
                return EMPTY;
              }),
              finalize(() => patchState(store, { isLoading: false })),
            ),
          ),
        ),
      ),

      fetchShowStatistics: rxMethod<number>(
        pipe(
          tap(() =>
            patchState(store, {
              showStats: { isLoading: true, topArtists: [], statistics: [] },
            }),
          ),
          switchMap((showId) => {
            const topArtistsRequest = showService.getTopArtists(showId);
            const statisticsRequest = showService.getStats(showId);

            return forkJoin([topArtistsRequest, statisticsRequest]).pipe(
              tap((details) =>
                patchState(store, {
                  showStats: {
                    isLoading: false,
                    topArtists: details[0],
                    statistics: details[1],
                  },
                }),
              ),
              catchError((err) => {
                patchState(store, {
                  showStats: {
                    isLoading: false,
                    topArtists: [],
                    statistics: [],
                  },
                });
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      updatePlaylist: rxMethod<Playlist>(
        pipe(
          tap(() =>
            patchState(store, {
              playlistSubmission: {
                success: undefined,
                statusCode: undefined,
                state: "in-progress" as const,
                id: undefined,
              },
            }),
          ),
          exhaustMap((update) => {
            // Optimistic update - rollback if the update fails.
            const before = store.playlists();
            patchState(store, (state) => ({
              playlists: state.playlists.map((entry) =>
                entry.id === update.id ? { ...entry, ...update } : entry,
              ),
            }));

            return playlistService.updatePlaylist(update).pipe(
              tap((pl) =>
                patchState(store, {
                  playlistSubmission: {
                    success: true,
                    statusCode: 201,
                    state: "updated" as const,
                    id: pl.id,
                  },
                }),
              ),
              catchError((err) => {
                patchState(store, {
                  playlists: before,
                  playlistSubmission: {
                    success: false,
                    statusCode: err.status ?? 500,
                    state: "failed" as const,
                    id: undefined,
                  },
                });
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      fetchPlaylistEntries: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { isLoading: true })),
          switchMap((id) =>
            playlistService.getEntriesForId(id).pipe(
              tap((entries) => {
                patchState(store, { playlistEntries: entries });
              }),
              catchError((err) => {
                patchState(store, { playlistEntries: [] });
                return EMPTY;
              }),
              finalize(() => patchState(store, { isLoading: false })),
            ),
          ),
        ),
      ),

      createPlaylistEntry: rxMethod<PlaylistEntry>(
        pipe(
          concatMap((input) =>
            playlistService.createEntry(input).pipe(
              tapResponse({
                next: (result) => {
                  patchState(store, {
                    playlistEntries: [...store.playlistEntries(), result],
                  });
                },
                error: (err) => {
                  console.error("API Error details:", err);
                },
              }),
            ),
          ),
        ),
      ),

      updatePlaylistEntry: rxMethod<PlaylistEntry>(
        pipe(
          exhaustMap((update) => {
            // Optimistic update - rollback if the update fails.
            const before = store.playlistEntries();
            patchState(store, (state) => ({
              playlistEntries: state.playlistEntries.map((entry) =>
                entry.id === update.id ? { ...entry, ...update } : entry,
              ),
            }));

            return playlistService.updateEntry(update).pipe(
              catchError((err) => {
                patchState(store, { playlistEntries: before });
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      reorderPlaylist: rxMethod<{ playlist: number; from: number; to: number }>(
        pipe(
          mergeMap((input) => {
            const before = store.playlistEntries();
            // Move the index
            var after = [...before];
            const [item] = after.splice(input.from - 1, 1);
            after.splice(input.to - 1, 0, item);
            // Reindex
            after = after.map((e, idx) => {
              return { ...e, index: idx + 1 };
            });
            // Update state optimistically.
            patchState(store, {
              playlistEntries: after,
            });

            return playlistService.move(item.id, input.to).pipe(
              catchError((err) => {
                patchState(store, { playlistEntries: before });
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      deletePlaylist: rxMethod<number>(
        pipe(
          exhaustMap((id) => {
            patchState(store, { isLoading: false });
            return playlistService.delete(id).pipe(
              tapResponse({
                next: () =>
                  patchState(store, (state) => ({
                    playlists: state.playlists.filter((pl) => pl.id !== id),
                  })),
                error: (err) =>
                  console.error("Failed to delete logging sheet", err),
                finalize: () => patchState(store, { isLoading: false }),
              }),
            );
          }),
        ),
      ),

      deletePlaylistEntry: rxMethod<number>(
        pipe(
          exhaustMap((id) => {
            const before = store.playlistEntries();

            patchState(store, (state) => ({
              playlistEntries: state.playlistEntries.filter(
                (entry) => entry.id !== id,
              ),
            }));

            return playlistService.deleteEntry(id).pipe(
              tap(() => {
                // 2. Success step: Now safely recalculate indexes if required.
                patchState(store, (state) => ({
                  playlistEntries: state.playlistEntries.map(
                    (current, idx) => ({
                      ...current,
                      index: idx + 1,
                    }),
                  ),
                }));
              }),
              catchError((err) => {
                patchState(store, { playlistEntries: before });
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      createNewPlaylist: rxMethod<NewPlaylist>(
        pipe(
          tap(() =>
            patchState(store, {
              playlistSubmission: {
                success: undefined,
                statusCode: undefined,
                state: "in-progress" as const,
                id: undefined,
              },
            }),
          ),
          exhaustMap((input) =>
            playlistService.createPlaylist(input).pipe(
              tapResponse({
                next: (result) => {
                  patchState(store, (state) => ({
                    playlistSubmission: {
                      success: true,
                      statusCode: 201,
                      state: "created" as const,
                      id: result.id,
                    },
                    playlists: [...state.playlists, result],
                  }));
                },
                error: (err: { status?: number }) => {
                  patchState(store, {
                    playlistSubmission: {
                      success: false,
                      statusCode: err.status ?? 500,
                      state: "failed" as const,
                      id: undefined,
                    },
                  });
                },
              }),
            ),
          ),
        ),
      ),

      clearPlaylistSubmission: rxMethod<void>(
        pipe(
          tap(() =>
            patchState(store, {
              playlistSubmission: undefined,
            }),
          ),
        ),
      ),

      completePlaylist: rxMethod<number>(
        pipe(
          tap((id) => {
            patchState(store, (state) => ({
              playlists: state.playlists.map((entry) =>
                entry.id === id
                  ? { ...entry, isLoading: true, complete: true }
                  : entry,
              ),
            }));
          }),
          exhaustMap((id) => {
            return playlistService.completePlaylist(id).pipe(
              tap(() => patchState(store, { isLoading: false })),
              catchError((err) => {
                patchState(store, (state) => ({
                  playlists: state.playlists.map((entry) =>
                    entry.id === id
                      ? { ...entry, isLoading: false, complete: false }
                      : entry,
                  ),
                }));
                return EMPTY;
              }),
            );
          }),
        ),
      ),

      fetchPlaylistAndEntries: rxMethod<number>(
        pipe(
          tap(() => patchState(store, { isLoading: true })),
          switchMap((id) => {
            // If all else fails, get everything.
            return playlistService.getPlaylistById(id).pipe(
              switchMap((playlist) => {
                const existingShow = store
                  .shows()
                  .find((s) => s.id === playlist.show);

                if (existingShow) {
                  // Only get the entries
                  return forkJoin({
                    entries: playlistService.getEntriesForId(playlist.id),
                  }).pipe(
                    tap(({ entries }) => {
                      patchState(store, (state) => ({
                        playlists: [...state.playlists, playlist],
                        playlistEntries: entries,
                        isLoading: false,
                      }));
                    }),
                  );
                }

                return forkJoin({
                  show: showService.getShows([playlist.show]),
                  entries: playlistService.getEntriesForId(playlist.id),
                }).pipe(
                  tap(({ show, entries }) => {
                    patchState(store, (state) => ({
                      shows: [...state.shows, ...show],
                      playlists: [...state.playlists, playlist],
                      playlistEntries: entries,
                      isLoading: false,
                    }));
                  }),
                );
              }),
              catchError((err) => {
                console.error(err);
                patchState(store, { isLoading: false });
                return EMPTY;
              }),
            );
          }),
        ),
      ),
    }),
  ),
);
