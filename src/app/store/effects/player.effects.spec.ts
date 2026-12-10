import { TestBed } from "@angular/core/testing";
import { provideMockActions } from "@ngrx/effects/testing";
import { Action, Store } from "@ngrx/store";
import { firstValueFrom, of, ReplaySubject } from "rxjs";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Update these imports to match your actual file paths
import { PlayerEffects } from "./player.effects";
import { MessageBankApi } from "../../services/message-bank.api";
import { PlayerActions } from "../actions/player.actions";
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from "@angular/platform-browser/testing";
import { TrackApi } from "../../services/track-api";
import { provideMockStore } from "@ngrx/store/testing";

describe("PlayerEffects", () => {
  let effects: PlayerEffects;
  let actions$: ReplaySubject<Action>;

  let trackApiMock: {};
  let mbApiMock: { getDownloadUrl: ReturnType<typeof vi.fn> };

  beforeAll(() => {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
  });

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    trackApiMock = {};
    mbApiMock = {
      getDownloadUrl: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        PlayerEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: TrackApi, useValue: trackApiMock },
        { provide: MessageBankApi, useValue: mbApiMock },
      ],
    });

    effects = TestBed.inject(PlayerEffects);
  });

  describe("playMessage$", () => {
    it("should fetch download URL, play audio, and dispatch PlayingMessage", async () => {
      // Arrange
      const mockPayload = {
        msg: { code: "MSG_123" },
      } as any;
      const mockDownloadUrl = "https://example.com";

      mbApiMock.getDownloadUrl.mockReturnValue(of({ url: mockDownloadUrl }));

      // Spy on the private/internal playAudio method on the effects instance
      const playAudioSpy = vi
        .spyOn(effects as any, "playAudio")
        .mockResolvedValue(undefined);

      const action = new PlayerActions.RequestPlayMessage(mockPayload);

      // Act
      actions$.next(action);
      const result = await firstValueFrom(effects.playMessage$);

      // Assert
      expect(mbApiMock.getDownloadUrl).toHaveBeenCalledWith("MSG_123");
      expect(playAudioSpy).toHaveBeenCalledWith(mockDownloadUrl);
      expect(result).toEqual(new PlayerActions.PlayingMessage(mockPayload));
    });
  });
});
