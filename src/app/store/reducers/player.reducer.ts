import { Track } from "app/models";
import { PlayerActions } from "../actions/player.actions";
import { Message } from "../../models/message";

export enum PlayerStatus {
  IDLE,
  LOADING,
  PLAYING,
  PAUSED,
}

export interface State {
  status: PlayerStatus;
  currentTrack?: Track;
  currentMsg?: Message;
  position?: number;
}

export const INITIAL_STATE: State = {
  status: PlayerStatus.IDLE,
};

export function reducer(
  state: State = INITIAL_STATE,
  action: PlayerActions.Actions,
) {
  switch (action.type) {
    case PlayerActions.Types.RequestPlay:
      return {
        ...state,
        currentTrack: (action as PlayerActions.RequestPlay).payload.track,
        position: 0,
        status: PlayerStatus.LOADING,
      };

    case PlayerActions.Types.RequestPlayMessage:
      return {
        ...state,
        currentMsg: (action as PlayerActions.RequestPlayMessage).payload.msg,
        position: 0,
        status: PlayerStatus.LOADING,
      };

    case PlayerActions.Types.RequestPause:
      return { ...state, status: PlayerStatus.LOADING };

    case PlayerActions.Types.Playing:
      const track = (action as any).payload
        ? (action as any).payload.track
        : state.currentTrack;
      const existingMsg = (action as any).payload ? null : state.currentMsg;

      return {
        ...state,
        status: PlayerStatus.PLAYING,
        currentTrack: track,
        currentMsg: existingMsg,
      };

    case PlayerActions.Types.PlayingMessage:
      const msg = (action as any).payload
        ? (action as any).payload.msg
        : state.currentMsg;

      return {
        ...state,
        status: PlayerStatus.PLAYING,
        currentTrack: null,
        currentMsg: msg,
      };

    case PlayerActions.Types.Paused:
      return {
        ...state,
        status: PlayerStatus.PAUSED,
      };

    case PlayerActions.Types.Completed:
      return {
        ...state,
        status: PlayerStatus.IDLE,
        currentTrack: null,
        currentMsg: null,
      };

    case PlayerActions.Types.UpdatePosition:
      return {
        ...state,
        position: (action as PlayerActions.UpdatePosition).payload,
      };

    default:
      return state;
  }
}
