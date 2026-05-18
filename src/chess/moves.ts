import { isSquareAttacked } from './attack';
import { getPiece, opponent } from './board';
import type { Board, Color, Move, Piece, Square } from './types';
import { isOnBoard } from './types';

function pushMove(moves: Move[], from: Square, to: Square, capture?: Piece): void {
  moves.push(capture ? { from, to, capture } : { from, to });
}

function addSlideMoves(
  board: Board,
  from: Square,
  directions: [number, number][],
  moves: Move[],
): void {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece) return;

  for (const [df, dr] of directions) {
    let file = from.file + df;
    let rank = from.rank + dr;

    while (isOnBoard(file, rank)) {
      const target = getPiece(board, file, rank);
      if (!target) {
        pushMove(moves, from, { file, rank });
      } else {
        if (target.color !== piece.color) {
          pushMove(moves, from, { file, rank }, target);
        }
        break;
      }
      file += df;
      rank += dr;
    }
  }
}

function addPawnMoves(board: Board, from: Square, moves: Move[]): void {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece || piece.type !== 'pawn') return;

  const forward = piece.color === 'white' ? -1 : 1;
  const startRank = piece.color === 'white' ? 6 : 1;
  const oneRank = from.rank + forward;

  if (isOnBoard(from.file, oneRank) && !getPiece(board, from.file, oneRank)) {
    pushMove(moves, from, { file: from.file, rank: oneRank });

    const twoRank = from.rank + forward * 2;
    if (from.rank === startRank && isOnBoard(from.file, twoRank) && !getPiece(board, from.file, twoRank)) {
      pushMove(moves, from, { file: from.file, rank: twoRank });
    }
  }

  for (const df of [-1, 1]) {
    const file = from.file + df;
    const rank = oneRank;
    if (!isOnBoard(file, rank)) continue;
    const target = getPiece(board, file, rank);
    if (target && target.color !== piece.color) {
      pushMove(moves, from, { file, rank }, target);
    }
  }
}

function addKnightMoves(board: Board, from: Square, moves: Move[]): void {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece) return;

  const offsets: [number, number][] = [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2],
  ];

  for (const [df, dr] of offsets) {
    const file = from.file + df;
    const rank = from.rank + dr;
    if (!isOnBoard(file, rank)) continue;
    const target = getPiece(board, file, rank);
    if (!target || target.color !== piece.color) {
      pushMove(moves, from, { file, rank }, target ?? undefined);
    }
  }
}

function addKingMoves(board: Board, from: Square, moves: Move[]): void {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece) return;

  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (df === 0 && dr === 0) continue;
      const file = from.file + df;
      const rank = from.rank + dr;
      if (!isOnBoard(file, rank)) continue;
      const target = getPiece(board, file, rank);
      if (!target || target.color !== piece.color) {
        pushMove(moves, from, { file, rank }, target ?? undefined);
      }
    }
  }
}

/** Pseudo-legal moves (ignores check). Castling, en passant, and promotion UI are deferred. */
export function generatePseudoLegalMoves(board: Board, from: Square): Move[] {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece) return [];

  const moves: Move[] = [];

  switch (piece.type) {
    case 'pawn':
      addPawnMoves(board, from, moves);
      break;
    case 'knight':
      addKnightMoves(board, from, moves);
      break;
    case 'bishop':
      addSlideMoves(
        board,
        from,
        [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ],
        moves,
      );
      break;
    case 'rook':
      addSlideMoves(
        board,
        from,
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ],
        moves,
      );
      break;
    case 'queen':
      addSlideMoves(
        board,
        from,
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ],
        moves,
      );
      break;
    case 'king':
      addKingMoves(board, from, moves);
      break;
  }

  return moves;
}

export function findKingSquare(board: Board, color: Color): Square | null {
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = getPiece(board, file, rank);
      if (piece?.color === color && piece.type === 'king') {
        return { file, rank };
      }
    }
  }
  return null;
}

export function isInCheck(board: Board, color: Color): boolean {
  const king = findKingSquare(board, color);
  if (!king) return false;
  return isSquareAttacked(board, king, opponent(color));
}
