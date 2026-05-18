import { getPiece } from './board';
import type { Board, Color, PieceType, Square } from './types';
import { isOnBoard } from './types';

const KNIGHT_OFFSETS: [number, number][] = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];

const BISHOP_DIRS: [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

const ROOK_DIRS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function attacksAlong(
  board: Board,
  from: Square,
  df: number,
  dr: number,
  byColor: Color,
  blockerTypes: PieceType[],
): boolean {
  let file = from.file + df;
  let rank = from.rank + dr;

  while (isOnBoard(file, rank)) {
    const piece = getPiece(board, file, rank);
    if (piece) {
      return piece.color === byColor && blockerTypes.includes(piece.type);
    }
    file += df;
    rank += dr;
  }

  return false;
}

function pawnOriginsAttacking(attacked: Square, color: Color): Square[] {
  const behind = color === 'white' ? 1 : -1;
  return [
    { file: attacked.file - 1, rank: attacked.rank + behind },
    { file: attacked.file + 1, rank: attacked.rank + behind },
  ];
}

export function isSquareAttacked(board: Board, square: Square, byColor: Color): boolean {
  for (const [df, dr] of KNIGHT_OFFSETS) {
    const file = square.file + df;
    const rank = square.rank + dr;
    if (!isOnBoard(file, rank)) continue;
    const piece = getPiece(board, file, rank);
    if (piece?.color === byColor && piece.type === 'knight') return true;
  }

  for (const origin of pawnOriginsAttacking(square, byColor)) {
    if (!isOnBoard(origin.file, origin.rank)) continue;
    const piece = getPiece(board, origin.file, origin.rank);
    if (piece?.color === byColor && piece.type === 'pawn') return true;
  }

  for (const [df, dr] of BISHOP_DIRS) {
    if (attacksAlong(board, square, df, dr, byColor, ['bishop', 'queen'])) return true;
  }

  for (const [df, dr] of ROOK_DIRS) {
    if (attacksAlong(board, square, df, dr, byColor, ['rook', 'queen'])) return true;
  }

  for (const [df, dr] of [...BISHOP_DIRS, ...ROOK_DIRS]) {
    const file = square.file + df;
    const rank = square.rank + dr;
    if (!isOnBoard(file, rank)) continue;
    const piece = getPiece(board, file, rank);
    if (piece?.color === byColor && piece.type === 'king') return true;
  }

  return false;
}
