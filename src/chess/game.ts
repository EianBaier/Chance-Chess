import { resolveCapture } from '../capture/resolver';
import type { CaptureResult } from '../capture/types';
import { createInitialBoard, getPiece, opponent } from './board';
import { getLegalMoves, applyMove, isCheckmate, isMoveLegal, isStalemate } from './rules';
import type { Board, Color, Move, Square } from './types';
import { squareKey, squaresEqual } from './types';

export interface GameState {
  board: Board;
  turn: Color;
  selected: Square | null;
  legalTargets: Set<string>;
  statusText: string;
  /** Set when the side to move has been checkmated. */
  winner: Color | null;
  isStalemate: boolean;
  /** Most recent capture dice outcome (shown in UI until next move). */
  lastCapture: CaptureResult | null;
}

export function isGameOver(state: GameState): boolean {
  return state.winner !== null || state.isStalemate;
}

function targetKey(from: Square, to: Square): string {
  return `${squareKey(from)}|${squareKey(to)}`;
}

export function createGame(): GameState {
  return {
    board: createInitialBoard(),
    turn: 'white',
    selected: null,
    legalTargets: new Set(),
    statusText: 'White to move',
    winner: null,
    isStalemate: false,
    lastCapture: null,
  };
}

function refreshStatus(state: GameState): void {
  const label = state.turn === 'white' ? 'White' : 'Black';
  state.statusText = `${label} to move`;
}

function clearSelection(state: GameState): void {
  state.selected = null;
  state.legalTargets = new Set();
}

function selectSquare(state: GameState, square: Square): void {
  const piece = getPiece(state.board, square.file, square.rank);
  if (!piece || piece.color !== state.turn) {
    clearSelection(state);
    return;
  }

  state.selected = square;
  const moves = getLegalMoves(state.board, square, state.turn);
  state.legalTargets = new Set(moves.map((m) => targetKey(m.from, m.to)));
}

export async function handleSquareClick(state: GameState, square: Square): Promise<void> {
  if (isGameOver(state)) return;

  if (state.selected) {
    const from = state.selected;
    const key = targetKey(from, square);

    if (state.legalTargets.has(key)) {
      const moves = getLegalMoves(state.board, from, state.turn);
      const move = moves.find((m) => squaresEqual(m.to, square));
      if (move) {
        await executeMove(state, move);
      }
      clearSelection(state);
      return;
    }

    if (squaresEqual(from, square)) {
      clearSelection(state);
      return;
    }
  }

  selectSquare(state, square);
}

async function executeMove(state: GameState, move: Move): Promise<void> {
  if (!isMoveLegal(state.board, move, state.turn)) return;

  const defender = getPiece(state.board, move.to.file, move.to.rank);
  const attacker = getPiece(state.board, move.from.file, move.from.rank);
  if (!attacker) return;

  if (defender && defender.color !== attacker.color) {
    const result = await resolveCapture(attacker, defender, move);
    state.lastCapture = result;
    if (!result.captured) {
      state.turn = state.turn === 'white' ? 'black' : 'white';
      evaluateEndOfGame(state);
      if (!isGameOver(state)) {
        refreshStatus(state);
      }
      return;
    }
    state.statusText = captureSuccessMessage(result);
  } else {
    state.lastCapture = null;
  }

  applyMove(state.board, move);
  state.turn = state.turn === 'white' ? 'black' : 'white';
  evaluateEndOfGame(state);
  if (!isGameOver(state) && state.lastCapture) {
    // Turn line takes priority; dice panel keeps roll details.
    refreshStatus(state);
  }
}

function evaluateEndOfGame(state: GameState): void {
  const sideToMove = state.turn;

  if (isCheckmate(state.board, sideToMove)) {
    state.winner = opponent(sideToMove);
    state.statusText = `${colorLabel(state.winner)} wins by checkmate!`;
    clearSelection(state);
    return;
  }

  if (isStalemate(state.board, sideToMove)) {
    state.isStalemate = true;
    state.statusText = 'Draw by stalemate.';
    clearSelection(state);
    return;
  }

  refreshStatus(state);
}

function colorLabel(color: Color): string {
  return color === 'white' ? 'White' : 'Black';
}

export function resetGame(state: GameState): void {
  state.board = createInitialBoard();
  state.turn = 'white';
  state.winner = null;
  state.isStalemate = false;
  state.lastCapture = null;
  clearSelection(state);
  refreshStatus(state);
}

function captureSuccessMessage(result: CaptureResult): string {
  if (result.kingAutoWin) {
    return `${colorLabel(result.attacker.color)} King captures!`;
  }
  const a = colorLabel(result.attacker.color);
  const d = colorLabel(result.defender.color);
  return `Capture! ${a} ${result.attacker.finalTotal} beats ${d} ${result.defender.finalTotal}`;
}

export function isLegalTarget(state: GameState, from: Square, to: Square): boolean {
  return state.legalTargets.has(targetKey(from, to));
}

export function isCaptureTarget(state: GameState, square: Square): boolean {
  if (!state.selected) return false;
  const key = targetKey(state.selected, square);
  if (!state.legalTargets.has(key)) return false;
  const target = getPiece(state.board, square.file, square.rank);
  return target !== null;
}
