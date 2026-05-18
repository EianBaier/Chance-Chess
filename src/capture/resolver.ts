import type { Move, Piece } from '../chess/types';
import {
  ATTACKER_BONUS,
  diceCountForPiece,
  rollDice,
  sumDice,
} from './dice';
import type { CaptureResult, SideRoll } from './types';

function buildRoll(piece: Piece, dice: number[], bonus: number): SideRoll {
  const rawTotal = sumDice(dice);
  return {
    color: piece.color,
    pieceType: piece.type,
    dice,
    rawTotal,
    bonus,
    finalTotal: rawTotal + bonus,
  };
}

function rollForDefender(defender: Piece): SideRoll {
  const count = diceCountForPiece(defender.type);
  const dice = rollDice(count);
  return buildRoll(defender, dice, 0);
}

/**
 * Resolves a capture by comparing dice totals.
 * Attacker gets +1. King as attacker always wins.
 */
export async function resolveCapture(
  attacker: Piece,
  defender: Piece,
  move: Move,
): Promise<CaptureResult> {
  const defenderRoll = rollForDefender(defender);

  if (attacker.type === 'king') {
    return {
      captured: true,
      kingAutoWin: true,
      attacker: buildRoll(attacker, [], 0),
      defender: defenderRoll,
      move,
    };
  }

  const attackerDice = rollDice(diceCountForPiece(attacker.type));
  const attackerRoll = buildRoll(attacker, attackerDice, ATTACKER_BONUS);
  const captured = attackerRoll.finalTotal > defenderRoll.finalTotal;

  return {
    captured,
    kingAutoWin: false,
    attacker: attackerRoll,
    defender: defenderRoll,
    move,
  };
}
