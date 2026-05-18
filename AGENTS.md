# Battle Chess — Agent Context

Read this file before making changes. It describes the product goal, architecture, conventions, and current implementation status.

## Vision

**Battle Chess** is standard chess with one major twist: **captures are not guaranteed**. When a piece moves onto an enemy square, both sides roll d6 dice (count depends on piece type); the attacker gets **+1** to their total. Higher total wins the capture.

Everything else should feel like chess: same board, same piece movement, turns, check, checkmate, and stalemate.

### Design intent

- **Shipped:** Hotseat chess with legal moves, check/checkmate/stalemate, and **dice-based captures** with roll UI.
- **Failed capture:** Attacker does not move; **turn passes** to the opponent (`lastCapture` shows both rolls in side panel).

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Language | TypeScript (strict) |
| Build / dev | Vite 6 |
| UI | Vanilla DOM + CSS (no React) |
| Deployment | Local only (`npm run dev`) |

### Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
```

---

## Architecture

```
src/
├── main.ts              # Entry: mounts board UI
├── style.css            # Board and layout styles
├── vite-env.d.ts
├── chess/               # Pure rules engine (no DOM)
│   ├── types.ts         # Color, Piece, Square, Move, Board
│   ├── board.ts         # Initial position, get/set piece, opponent()
│   ├── moves.ts         # Pseudo-legal move generation, isInCheck
│   ├── attack.ts        # Square attacked? (for check)
│   ├── rules.ts         # Legal moves, checkmate, stalemate, apply move
│   └── game.ts          # GameState, turns, selection, end-game
├── capture/             # Capture resolution (dice)
│   ├── types.ts         # CaptureResult, SideRoll
│   ├── dice.ts          # Dice counts per piece, roll helpers
│   └── resolver.ts      # resolveCapture() — compare totals
└── ui/
    ├── boardView.ts     # Board grid, header, capture panel host
    ├── captureRollView.ts  # Dice roll display after captures
    └── pieceGlyphs.ts   # Unicode chess symbols
```

### Data flow

1. User clicks square → `game.handleSquareClick()` (no-op if game over)
2. Select own piece → `rules.getLegalMoves()` → highlight targets
3. Click legal target → `executeMove()` → if capture, `capture.resolveCapture()` → `rules.applyMove()`
4. Switch turn → `evaluateEndOfGame()` — checkmate or stalemate on **side to move**
5. UI re-renders from `GameState`

**Important:** Keep chess rules in `chess/` and capture randomness in `capture/`. Do not bake dice logic into move generation.

---

## Board coordinates (read carefully)

Internal board: `board[rank][file]`, both 0–7.

| Index | Meaning |
|-------|---------|
| rank `0` | Black back rank |
| rank `1` | Black pawns |
| rank `6` | White pawns |
| rank `7` | White back rank |
| file `0`–`7` | a–h |

**Pawn direction**

- White advances toward **decreasing** rank (`forward = -1`), start rank `6`, promotes on rank `0`.
- Black advances toward **increasing** rank (`forward = +1`), start rank `1`, promotes on rank `7`.

**UI orientation** (`boardView.ts`)

- Renders rank `0` at the **top** (black), rank `7` at the **bottom** (white).
- Rank labels use chess notation: `RANKS - rank` (8 at top, 1 at bottom).
- File labels: a–h left to right.

Click coordinates map directly to `{ file, rank }`; no extra flip between UI and engine.

---

## Agreed product decisions

- **Two-player hotseat** — White/Black alternate; no AI/network yet.
- **Check enforced** — Cannot make a move that leaves own king in check.
- **Checkmate / stalemate** — Detected after each move; game ends, board frozen.
- **Dice captures** — See [Capture rules](#capture-rules-dice) below.
- **Simple 2D board** — Click to select, click destination to move; green = selected, blue = move target, red ring = capture target.
- **Deferred** — Castling, en passant, promotion picker UI, dice animation, move history, undo.

---

## Game state (`chess/game.ts`)

```ts
interface GameState {
  board: Board;
  turn: Color;              // side to move (unchanged on game over)
  selected: Square | null;
  legalTargets: Set<string>;
  statusText: string;
  winner: Color | null;     // set on checkmate (winner = side that delivered mate)
  isStalemate: boolean;
  lastCapture: CaptureResult | null;  // shown in capture panel until next non-capture move
}
```

| Helper | Purpose |
|--------|---------|
| `isGameOver(state)` | `winner !== null` or `isStalemate` |
| `evaluateEndOfGame(state)` | Called after each move; sets status and clears selection |
| `resetGame(state)` | Full reset including `winner` / `isStalemate` |

**End-game messages**

- Checkmate: `"White wins by checkmate!"` / `"Black wins by checkmate!"`
- Stalemate: `"Draw by stalemate."`

**UI when game over** (`boardView.ts`)

- Status styled with `.status-game-over` (wins also `.status-winner`)
- Squares `disabled`; button label **“Play again”** (otherwise **“New game”**)
- `resetGame()` restores normal play

---

## Rules (`chess/rules.ts`)

| Function | Behavior |
|----------|----------|
| `getLegalMoves(board, from, color)` | Pseudo-legal moves filtered by check |
| `getAllLegalMoves(board, color)` | All legal moves for a side |
| `isCheckmate(board, color)` | In check and no legal moves |
| `isStalemate(board, color)` | Not in check and no legal moves |
| `applyMove(board, move)` | Applies move; pawn auto-queens on back rank |

Checkmate is evaluated on the **side to move** immediately after the opponent’s move.

---

## Implementation status

### Done

- [x] Vite + TypeScript project scaffold
- [x] Initial chess position and board cloning
- [x] Move generation: pawn, knight, bishop, rook, queen, king
- [x] Check detection and legal-move filtering
- [x] Pawn double-step, diagonal captures, correct pawn direction
- [x] Auto-promotion to queen on back rank (no piece choice UI)
- [x] Hotseat turn switching and status text
- [x] Board UI with coordinates, piece glyphs, legal-move hints
- [x] Board orientation: white bottom, black top
- [x] Dice captures — roll UI, +1 attacker bonus, piece-based die counts
- [x] King attacker auto-wins; failed capture does not move attacker
- [x] Checkmate — detection, winner message, frozen board, Play again
- [x] Stalemate — draw message, same end-game UX

### Not done (roadmap)

- [ ] **Castling**
- [ ] **En passant**
- [ ] **Promotion UI** — Choose queen/rook/bishop/knight
- [ ] **In-check indicator** — Highlight king (optional polish)
- [ ] **Move history** / algebraic notation (optional)
- [ ] **Persist or undo** (optional)

---

## Capture rules (dice)

| Piece | Dice rolled |
|-------|-------------|
| Pawn | 1 |
| Knight, Bishop, Rook | 2 |
| Queen | 3 |
| King (attacker) | Auto win — no attacker roll |

- Each die is d6; **sum** all dice for that side’s `rawTotal`.
- **Attacker** adds **+1** bonus → `finalTotal`.
- **Defender** has no bonus.
- Capture succeeds if `attacker.finalTotal > defender.finalTotal` (strictly greater).
- **King attacking:** always captures; defender still rolls (shown in UI).

`capture/resolver.ts` is the single integration point. `chess/game.ts` calls it before `applyMove`; on failure the move is aborted and **turn passes** to the opponent.

---

## Known pitfalls (from prior bugs)

1. **`attack.ts` sliding rays** — Must require `piece.color === byColor` on the first blocker; friendly pieces on a ray must not count as attacks.
2. **Pawn direction** — Must match rank layout (white toward `0`, black toward `7`); do not assume white is on rank 1.
3. **UI rank loop** — Display order is `rank 0..7` (black top); engine indices stay the same.
4. **Checkmate timing** — Run end-game check **after** switching `turn` to the side that is now mated.

---

## Files to touch for common tasks

| Task | Files |
|------|--------|
| Change move rules | `chess/moves.ts`, `chess/rules.ts` |
| Change check / mate logic | `chess/attack.ts`, `chess/moves.ts`, `chess/rules.ts` |
| Change turn / selection / end game | `chess/game.ts` |
| Add dice captures | `capture/resolver.ts`, `capture/odds.ts`, possibly `ui/boardView.ts` |
| Board look & feel | `style.css`, `ui/boardView.ts` |

---

## Out of scope unless asked

- Multiplayer networking
- AI opponent
- Accounts, databases, deployment

---

*Last updated: May 2026 — playable hotseat chess with dice captures, checkmate, and roll UI.*
