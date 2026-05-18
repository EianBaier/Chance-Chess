import type { Board, Color, Piece, PieceType } from './types';
import { FILES, RANKS } from './types';

const PIECE_ORDER: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

function createPiece(color: Color, type: PieceType): Piece {
  return { color, type };
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: RANKS }, () =>
    Array.from({ length: FILES }, () => null),
  );

  for (let file = 0; file < FILES; file++) {
    board[0][file] = createPiece('black', PIECE_ORDER[file]);
    board[1][file] = createPiece('black', 'pawn');
    board[6][file] = createPiece('white', 'pawn');
    board[7][file] = createPiece('white', PIECE_ORDER[file]);
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function getPiece(board: Board, file: number, rank: number): Piece | null {
  if (file < 0 || file >= FILES || rank < 0 || rank >= RANKS) return null;
  return board[rank][file];
}

export function setPiece(board: Board, file: number, rank: number, piece: Piece | null): void {
  board[rank][file] = piece;
}

export function opponent(color: Color): Color {
  return color === 'white' ? 'black' : 'white';
}
