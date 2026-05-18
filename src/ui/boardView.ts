import {
  createGame,
  handleSquareClick,
  isCaptureTarget,
  isGameOver,
  resetGame,
  type GameState,
} from '../chess/game';
import { getPiece } from '../chess/board';
import type { Square } from '../chess/types';
import { FILES, RANKS, squareKey, squaresEqual } from '../chess/types';
import { pieceGlyph } from './pieceGlyphs';
import { renderCaptureRollPanel } from './captureRollView';
import { createRulesPanel } from './rulesPanel';

const FILE_LABELS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function mountBoard(root: HTMLElement): void {
  const state = createGame();

  const shell = document.createElement('div');
  shell.className = 'app-shell';

  const header = document.createElement('header');
  header.className = 'header';

  const title = document.createElement('h1');
  title.textContent = 'Battle Chess';

  const status = document.createElement('p');
  status.className = 'status';
  status.id = 'status';

  const capturePanel = document.createElement('section');
  capturePanel.className = 'capture-panel';
  capturePanel.setAttribute('aria-live', 'polite');

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'reset-btn';
  resetBtn.textContent = 'New game';

  header.append(title, status, resetBtn);

  const boardColumn = document.createElement('div');
  boardColumn.className = 'board-column';

  const gameMain = document.createElement('div');
  gameMain.className = 'game-main';

  const boardWrap = document.createElement('div');
  boardWrap.className = 'board-wrap';

  const coordTop = document.createElement('div');
  coordTop.className = 'coord-row coord-top';

  const spacer = document.createElement('span');
  spacer.className = 'coord-corner';
  coordTop.append(spacer);
  for (const label of FILE_LABELS) {
    const span = document.createElement('span');
    span.className = 'coord-label';
    span.textContent = label;
    coordTop.append(span);
  }

  const boardGrid = document.createElement('div');
  boardGrid.className = 'board';
  boardGrid.setAttribute('role', 'grid');
  boardGrid.setAttribute('aria-label', 'Chess board');

  boardWrap.append(coordTop, boardGrid);

  const rulesPanel = createRulesPanel();

  const boardPlayArea = document.createElement('div');
  boardPlayArea.className = 'board-play-area';
  boardPlayArea.append(rulesPanel, boardWrap, capturePanel);

  const boardCenter = document.createElement('div');
  boardCenter.className = 'board-center';

  boardColumn.append(header, boardPlayArea);
  boardCenter.append(boardColumn);
  gameMain.append(boardCenter);
  shell.append(gameMain);
  root.append(shell);

  resetBtn.addEventListener('click', () => {
    resetGame(state);
    render(state, status, capturePanel, boardGrid, resetBtn);
  });

  render(state, status, capturePanel, boardGrid, resetBtn);
}

function render(
  state: GameState,
  statusEl: HTMLElement,
  capturePanelEl: HTMLElement,
  boardEl: HTMLElement,
  resetBtn: HTMLButtonElement,
): void {
  statusEl.textContent = state.statusText;
  renderCaptureRollPanel(capturePanelEl, state.lastCapture);
  statusEl.classList.toggle('status-game-over', isGameOver(state));
  statusEl.classList.toggle('status-winner', state.winner !== null);
  resetBtn.textContent = isGameOver(state) ? 'Play again' : 'New game';
  boardEl.classList.toggle('board-frozen', isGameOver(state));
  boardEl.replaceChildren();

  const frozen = isGameOver(state);

  for (let rank = 0; rank < RANKS; rank++) {
    const rankRow = document.createElement('div');
    rankRow.className = 'board-row';

    const rankLabel = document.createElement('span');
    rankLabel.className = 'coord-label coord-rank';
    rankLabel.textContent = String(RANKS - rank);
    rankRow.append(rankLabel);

    for (let file = 0; file < FILES; file++) {
      const square: Square = { file, rank };
      const isLight = (file + rank) % 2 === 0;
      const selected = state.selected && squaresEqual(state.selected, square);
      const isTarget =
        state.selected &&
        state.legalTargets.has(`${squareKey(state.selected)}|${squareKey(square)}`);
      const isCapture = isCaptureTarget(state, square);

      const cell = document.createElement('button');
      cell.type = 'button';
      cell.disabled = frozen;
      cell.className = [
        'square',
        isLight ? 'light' : 'dark',
        selected ? 'selected' : '',
        isTarget ? 'target' : '',
        isCapture ? 'capture' : '',
        frozen ? 'frozen' : '',
      ]
        .filter(Boolean)
        .join(' ');
      cell.dataset.file = String(file);
      cell.dataset.rank = String(rank);
      cell.setAttribute('aria-label', squareLabel(file, rank, state));

      if (isTarget && !isCapture && !frozen) {
        const dot = document.createElement('span');
        dot.className = 'move-hint';
        cell.append(dot);
      }

      const piece = getPiece(state.board, file, rank);
      if (piece) {
        const span = document.createElement('span');
        span.className = `piece piece-${piece.color}`;
        span.textContent = pieceGlyph(piece.color, piece.type);
        cell.append(span);
      }

      if (!frozen) {
        cell.addEventListener('click', async () => {
          await handleSquareClick(state, square);
          render(state, statusEl, capturePanelEl, boardEl, resetBtn);
        });
      }

      rankRow.append(cell);
    }

    boardEl.append(rankRow);
  }
}

function squareLabel(file: number, rank: number, state: GameState): string {
  const name = `${FILE_LABELS[file]}${RANKS - rank}`;
  const piece = getPiece(state.board, file, rank);
  if (!piece) return `Empty ${name}`;
  return `${piece.color} ${piece.type} on ${name}`;
}
