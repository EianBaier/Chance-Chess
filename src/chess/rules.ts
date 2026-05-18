import { cloneBoard, getPiece, setPiece } from './board';
import { generatePseudoLegalMoves, isInCheck } from './moves';
import type { Board, Color, Move, Square } from './types';
import { squareKey, squaresEqual } from './types';

function applyMoveToBoard(board: Board, move: Move): void {
  const piece = getPiece(board, move.from.file, move.from.rank);
  setPiece(board, move.from.file, move.from.rank, null);
  setPiece(board, move.to.file, move.to.rank, piece);

  if (piece?.type === 'pawn') {
    const promotedRank = piece.color === 'white' ? 0 : 7;
    if (move.to.rank === promotedRank) {
      setPiece(board, move.to.file, move.to.rank, { color: piece.color, type: 'queen' });
    }
  }
}

export function getLegalMoves(board: Board, from: Square, forColor: Color): Move[] {
  const piece = getPiece(board, from.file, from.rank);
  if (!piece || piece.color !== forColor) return [];

  return generatePseudoLegalMoves(board, from).filter((move) => {
    const trial = cloneBoard(board);
    applyMoveToBoard(trial, move);
    return !isInCheck(trial, forColor);
  });
}

export function hasLegalMoves(board: Board, color: Color): boolean {
  return getAllLegalMoves(board, color).length > 0;
}

export function isCheckmate(board: Board, color: Color): boolean {
  return isInCheck(board, color) && !hasLegalMoves(board, color);
}

export function isStalemate(board: Board, color: Color): boolean {
  return !isInCheck(board, color) && !hasLegalMoves(board, color);
}

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const moves: Move[] = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = getPiece(board, file, rank);
      if (piece?.color !== color) continue;
      moves.push(...getLegalMoves(board, { file, rank }, color));
    }
  }
  return moves;
}

export function isMoveLegal(board: Board, move: Move, forColor: Color): boolean {
  return getLegalMoves(board, move.from, forColor).some(
    (legal) => squaresEqual(legal.from, move.from) && squaresEqual(legal.to, move.to),
  );
}

export function applyMove(board: Board, move: Move): void {
  applyMoveToBoard(board, move);
}

export function legalMoveKey(move: Move): string {
  return `${squareKey(move.from)}->${squareKey(move.to)}`;
}
