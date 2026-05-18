import type { PieceType } from '../chess/types';

const ATTACKER_BONUS = 1;

export function diceCountForPiece(type: PieceType): number {
  switch (type) {
    case 'pawn':
      return 1;
    case 'knight':
    case 'bishop':
    case 'rook':
      return 2;
    case 'queen':
      return 3;
    case 'king':
      return 0;
  }
}

/**
 * Uniform random integer in [1, 6] using crypto RNG (unbiased).
 * Each call is independent of prior rolls.
 */
export function rollD6(): number {
  const bytes = new Uint8Array(1);
  // Reject values above largest multiple of 6 below 256 to avoid modulo bias.
  const limit = 252;
  do {
    crypto.getRandomValues(bytes);
  } while (bytes[0] > limit);
  return (bytes[0] % 6) + 1;
}

/** Roll `count` independent d6 values. */
export function rollDice(count: number): number[] {
  return Array.from({ length: count }, () => rollD6());
}

export function sumDice(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

export { ATTACKER_BONUS };
