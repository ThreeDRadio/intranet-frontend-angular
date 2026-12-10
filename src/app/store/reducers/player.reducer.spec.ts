import { describe, expect, it } from "vitest";
import { reducer, INITIAL_STATE, PlayerStatus, State } from "./player.reducer";
import { PlayerActions } from "../actions/player.actions";
import { Message } from "../../models/message";
import { Track } from "../../models/track";

describe("Player Reducer", () => {
  const mockTrack: Track = {
    id: 100,
    trackartist: "Test Artist",
    tracktitle: "Test Track Title",
    tracklength: 100,
    tracknum: 1,
    release: 1000,
    hiAvailable: false,
  };
  const mockMsg: Message = {
    id: 2,
    type: "TEST",
    code: "TEST1",
    title: "Test Message",
    nq: "",
    expirydate: "2026-01-01",
    fldproducer: "test",
    duration: 30,
    available: false,
  };

  describe("unknown / default action", () => {
    it("should return the initial state when state is undefined", () => {
      const action = { type: "UNKNOWN_ACTION" } as any;
      const result = reducer(undefined, action);

      expect(result).toBe(INITIAL_STATE);
    });

    it("should return the current state for an unhandled action", () => {
      const currentState: State = {
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        position: 42,
      };
      const action = { type: "UNKNOWN_ACTION" } as any;
      const result = reducer(currentState, action);

      expect(result).toBe(currentState);
    });
  });

  describe("RequestPlay", () => {
    it("should set currentTrack, reset position to 0, and set status to LOADING", () => {
      const prevState: State = {
        ...INITIAL_STATE,
        position: 50,
      };
      const action = new PlayerActions.RequestPlay({ track: mockTrack } as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.LOADING,
        currentTrack: mockTrack,
        position: 0,
      });
    });
  });

  describe("RequestPlayMessage", () => {
    it("should set currentMsg, reset position to 0, and set status to LOADING", () => {
      const prevState: State = {
        ...INITIAL_STATE,
        position: 25,
      };
      const action = new PlayerActions.RequestPlayMessage({
        msg: mockMsg,
      } as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.LOADING,
        currentMsg: mockMsg,
        position: 0,
      });
    });
  });

  describe("RequestPause", () => {
    it("should set status to LOADING while preserving other state properties", () => {
      const prevState: State = {
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        position: 15,
      };
      const action = new PlayerActions.RequestPause();
      const result = reducer(prevState, action);

      expect(result).toEqual({
        ...prevState,
        status: PlayerStatus.LOADING,
      });
    });
  });

  describe("Playing", () => {
    it("should update currentTrack, clear currentMsg, and set status to PLAYING when payload is provided", () => {
      const prevState: State = {
        status: PlayerStatus.LOADING,
        currentMsg: mockMsg,
        position: 0,
      };
      const action = new PlayerActions.Playing({ track: mockTrack } as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        currentMsg: null,
        position: 0,
      });
    });

    it("should retain existing currentTrack and currentMsg when payload is omitted", () => {
      const prevState: State = {
        status: PlayerStatus.PAUSED,
        currentTrack: mockTrack,
        currentMsg: mockMsg,
        position: 30,
      };
      const action = new PlayerActions.Playing(undefined as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        currentMsg: mockMsg,
        position: 30,
      });
    });
  });

  describe("PlayingMessage", () => {
    it("should update currentMsg, clear currentTrack, and set status to PLAYING when payload is provided", () => {
      const prevState: State = {
        status: PlayerStatus.LOADING,
        currentTrack: mockTrack,
        position: 0,
      };
      const action = new PlayerActions.PlayingMessage({ msg: mockMsg } as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.PLAYING,
        currentTrack: null,
        currentMsg: mockMsg,
        position: 0,
      });
    });

    it("should retain existing currentMsg and clear currentTrack when payload is omitted", () => {
      const prevState: State = {
        status: PlayerStatus.PAUSED,
        currentTrack: mockTrack,
        currentMsg: mockMsg,
        position: 10,
      };
      const action = new PlayerActions.PlayingMessage(undefined as any);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        status: PlayerStatus.PLAYING,
        currentTrack: null,
        currentMsg: mockMsg,
        position: 10,
      });
    });
  });

  describe("Paused", () => {
    it("should set status to PAUSED", () => {
      const prevState: State = {
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        position: 20,
      };
      const action = new PlayerActions.Paused();
      const result = reducer(prevState, action);

      expect(result).toEqual({
        ...prevState,
        status: PlayerStatus.PAUSED,
      });
    });
  });

  describe("Completed", () => {
    it("should set status to IDLE and set track to null", () => {
      const prevState: State = {
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        position: 120,
      };
      const action = new PlayerActions.Completed();
      const result = reducer(prevState, action);

      expect(result).toEqual({
        ...prevState,
        status: PlayerStatus.IDLE,
        currentTrack: null,
        currentMsg: null,
      });
    });
  });

  describe("UpdatePosition", () => {
    it("should update the playback position", () => {
      const prevState: State = {
        status: PlayerStatus.PLAYING,
        currentTrack: mockTrack,
        position: 10,
      };
      const action = new PlayerActions.UpdatePosition(45);
      const result = reducer(prevState, action);

      expect(result).toEqual({
        ...prevState,
        position: 45,
      });
    });
  });
});
