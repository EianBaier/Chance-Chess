import type { CaptureResult, SideRoll } from '../capture/types';
import type { PieceType } from '../chess/types';

const PIECE_LABELS: Record<PieceType, string> = {
  pawn: 'Pawn',
  knight: 'Knight',
  bishop: 'Bishop',
  rook: 'Rook',
  queen: 'Queen',
  king: 'King',
};

function colorLabel(color: 'white' | 'black'): string {
  return color === 'white' ? 'White' : 'Black';
}

function renderDie(value: number): HTMLElement {
  const die = document.createElement('span');
  die.className = 'die';
  die.textContent = String(value);
  die.setAttribute('aria-label', `Rolled ${value}`);
  return die;
}

function renderSideRoll(side: SideRoll, role: 'attacker' | 'defender', kingAutoWin: boolean): HTMLElement {
  const row = document.createElement('div');
  row.className = `roll-row roll-row-${role} roll-row-${side.color}`;

  const heading = document.createElement('div');
  heading.className = 'roll-heading';
  const roleLabel = role === 'attacker' ? 'Attacker' : 'Defender';
  heading.textContent = `${colorLabel(side.color)} (${PIECE_LABELS[side.pieceType]}) — ${roleLabel}`;

  const diceRow = document.createElement('div');
  diceRow.className = 'dice-row';

  if (kingAutoWin && role === 'attacker') {
    const auto = document.createElement('span');
    auto.className = 'roll-auto-win';
    auto.textContent = 'Auto win';
    diceRow.append(auto);
  } else if (side.dice.length === 0) {
    const none = document.createElement('span');
    none.className = 'roll-none';
    none.textContent = '—';
    diceRow.append(none);
  } else {
    for (const value of side.dice) {
      diceRow.append(renderDie(value));
    }
  }

  const total = document.createElement('div');
  total.className = 'roll-total';

  if (kingAutoWin && role === 'attacker') {
    total.textContent = 'King always wins';
  } else if (side.bonus > 0) {
    total.textContent = `${side.rawTotal} + ${side.bonus} = ${side.finalTotal}`;
  } else {
    total.textContent = `Total: ${side.finalTotal}`;
  }

  row.append(heading, diceRow, total);
  return row;
}

export function renderCaptureRollPanel(
  container: HTMLElement,
  result: CaptureResult | null,
): void {
  container.replaceChildren();

  const panelTitle = document.createElement('h2');
  panelTitle.className = 'dice-rolls-title';
  panelTitle.textContent = 'Dice rolls';

  const content = document.createElement('div');
  content.className = 'capture-roll-content';

  if (!result) {
    const empty = document.createElement('p');
    empty.className = 'capture-roll-empty';
    empty.textContent = 'Rolls appear here when a piece attempts a capture.';
    content.append(empty);
  } else {
    const subtitle = document.createElement('p');
    subtitle.className = 'capture-roll-subtitle';
    subtitle.textContent = result.captured ? 'Capture succeeded' : 'Capture failed';

    const outcome = document.createElement('p');
    outcome.className = `capture-outcome ${result.captured ? 'success' : 'failure'}`;
    if (result.kingAutoWin) {
      outcome.textContent = `${colorLabel(result.attacker.color)} King wins the battle.`;
    } else {
      outcome.textContent = `${colorLabel(result.attacker.color)} ${result.attacker.finalTotal} vs ${colorLabel(result.defender.color)} ${result.defender.finalTotal}`;
    }

    const rolls = document.createElement('div');
    rolls.className = 'capture-rolls';
    rolls.append(
      renderSideRoll(result.attacker, 'attacker', result.kingAutoWin),
      renderSideRoll(result.defender, 'defender', false),
    );

    content.append(subtitle, outcome, rolls);
  }

  container.append(panelTitle, content);
}
