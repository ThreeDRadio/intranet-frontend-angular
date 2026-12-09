import { inject, Injectable } from "@angular/core";
import { TrackApi } from "app/services/track-api";
import { PlayerActions } from "../actions/player.actions";
import { Actions, ofType, createEffect } from "@ngrx/effects";
import { map, switchMap, tap } from "rxjs/operators";
import { Howl, Howler } from "howler";
import { Store } from "@ngrx/store";
import { interval, Subscription } from "rxjs";
import { MessageBankApi } from "../../services/message-bank.api";

@Injectable()
export class PlayerEffects {
  private actions$ = inject(Actions<PlayerActions.Actions>);
  private trackApi = inject(TrackApi);
  private mbApi = inject(MessageBankApi);
  private store: Store<any> = inject(Store<any>);
  private currentTrack: Howl;
  private updates: Subscription;

  playTrack$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestPlay),
      switchMap(async (action: PlayerActions.RequestPlay) => {
        const url = await this.trackApi
          .getDownloadUrl(action.payload.track.id, "lo")
          .toPromise();
        await this.playTrack(url.url);
        return action;
      }),
      map(
        (action: PlayerActions.RequestPlay) =>
          new PlayerActions.Playing(action.payload),
      ),
    ),
  );

  playMessage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestPlayMessage),
      switchMap(async (action: PlayerActions.RequestPlayMessage) => {
        const url = await this.mbApi
          .getDownloadUrl(action.payload.msg.code)
          .toPromise();
        await this.playTrack(url.url);
        return action;
      }),
      map(
        (action: PlayerActions.RequestPlayMessage) =>
          new PlayerActions.PlayingMessage(action.payload),
      ),
    ),
  );

  pause$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestPause),
      tap(() => {
        this.currentTrack.pause();
      }),
      map(() => new PlayerActions.Paused()),
    ),
  );

  seek$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestSeek),
      tap((action: PlayerActions.RequestSeek) => {
        this.currentTrack.seek(action.payload);
      }),
      map(() => new PlayerActions.SeekSuccess()),
    ),
  );

  resume$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestResume),
      tap(() => {
        this.currentTrack.play();
      }),
      map(() => new PlayerActions.Playing()),
    ),
  );

  private playTrack(url: string) {
    return new Promise<void>((resolve, reject) => {
      if (this.currentTrack) {
        this.currentTrack.stop();
      }
      if (this.updates) {
        this.updates.unsubscribe();
      }
      this.currentTrack = new Howl({
        format: "mp3",
        src: [url],
        autoplay: true,
        html5: true,
        onplay: () => {
          resolve();
        },
        onloaderror: (id, reason) => {
          console.log(reason);
          reject(reason);
        },
        onend: () => this.emitComplete(),
      });
      this.updates = interval(1000).subscribe(() => {
        this.store.dispatch(
          new PlayerActions.UpdatePosition(this.currentTrack.seek() as number),
        );
      });
    });
  }

  private emitComplete() {
    this.store.dispatch(new PlayerActions.Completed());
    this.updates.unsubscribe();
    this.updates = null;
  }
}
