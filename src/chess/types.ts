export type Color = 'white' | 'black';

export type PieceType = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king';

export interface Piece {
  color: Color;
  type: PieceType;
}

export interface Square {
  file: number;
  rank: number;
}

export interface Move {
  from: Square;
  to: Square;
  /** Set when the move captures an enemy piece (dice resolution later). */
  capture?: Piece;
}

export type Board = (Piece | null)[][];

export const FILES = 8;
export const RANKS = 8;

export function squareKey(square: Square): string {
  return `${square.file},${square.rank}`;
}

export function squaresEqual(a: Square, b: Square): boolean {
  return a.file === b.file && a.rank === b.rank;
}

export function isOnBoard(file: number, rank: number): boolean {
  return file >= 0 && file < FILES && rank >= 0 && rank < RANKS;
}
