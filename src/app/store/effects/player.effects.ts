import { inject, Injectable } from "@angular/core";
import { PlayerActions } from "../actions/player.actions";
import { Actions, ofType, createEffect } from "@ngrx/effects";
import { map, switchMap, tap } from "rxjs/operators";
import { Howl } from "howler";
import { Store } from "@ngrx/store";
import { firstValueFrom, interval, Subscription } from "rxjs";
import { MessageBankApi } from "../../services/message-bank.api";
import { TrackApi } from "../../services/track-api";

@Injectable()
export class PlayerEffects {
  private actions$ = inject(Actions<PlayerActions.Actions>);
  private trackApi: TrackApi = inject(TrackApi);
  private mbApi = inject(MessageBankApi);
  private store: Store<any> = inject(Store<any>);
  private currentAudio: Howl;
  private updates: Subscription;

  playTrack$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestPlay),
      switchMap(async (action: PlayerActions.RequestPlay) => {
        const dl: { url: string } = await firstValueFrom(
          this.trackApi.getDownloadUrl(action.payload.track.id, "lo"),
        );
        await this.playAudio(dl.url);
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
        const msgDl = await firstValueFrom(
          this.mbApi.getDownloadUrl(action.payload.msg.code),
        );
        await this.playAudio(msgDl.url);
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
        this.currentAudio.pause();
      }),
      map(() => new PlayerActions.Paused()),
    ),
  );

  seek$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestSeek),
      tap((action: PlayerActions.RequestSeek) => {
        this.currentAudio.seek(action.payload);
      }),
      map(() => new PlayerActions.SeekSuccess()),
    ),
  );

  resume$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PlayerActions.Types.RequestResume),
      tap(() => {
        this.currentAudio.play();
      }),
      map(() => new PlayerActions.Playing()),
    ),
  );

  private playAudio(url: string) {
    return new Promise<void>((resolve, reject) => {
      if (this.currentAudio) {
        this.currentAudio.stop();
      }
      if (this.updates) {
        this.updates.unsubscribe();
      }
      this.currentAudio = new Howl({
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
          new PlayerActions.UpdatePosition(this.currentAudio.seek() as number),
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
