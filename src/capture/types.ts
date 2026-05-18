import type { Color, Move, PieceType } from '../chess/types';

export interface SideRoll {
  color: Color;
  pieceType: PieceType;
  dice: number[];
  rawTotal: number;
  bonus: number;
  finalTotal: number;
}

export interface CaptureResult {
  captured: boolean;
  attacker: SideRoll;
  defender: SideRoll;
  /** King as attacker — no roll, capture always succeeds. */
  kingAutoWin: boolean;
  move: Move;
}
