# Snapfill

An endless casual block puzzle game for Android and iOS. Drag pieces onto an 8×8 grid, fill rows and columns to clear them, and survive as long as possible.

---

## Tech Stack

| Layer | Library | Version |
|---|---|---|
| Framework | Expo SDK | 54.0 |
| Runtime | React Native | 0.81.5 |
| Routing | Expo Router | 6.x |
| Language | TypeScript | strict |
| Animations | React Native Reanimated | 4.1 |
| Gestures | React Native Gesture Handler | 2.28 |
| State | Zustand | 5.x |
| Storage | expo-sqlite | 16.x |
| Ads | react-native-google-mobile-ads | — |
| Tests | Jest + jest-expo | 29 / 54 |

---

## Project Structure

```
app/
  _layout.tsx         Root layout — GestureHandlerRootView, SafeAreaProvider, SQLiteProvider
  index.tsx           Home / start screen
  game.tsx            Main game screen
  game-over.tsx       Game over modal (transparent overlay)

components/
  Board.tsx           8×8 grid with ghost overlay and line-clear flash animation
  BlockPiece.tsx      Renders any piece shape at any cell size
  PieceTray.tsx       3-slot tray with PanGesture handlers
  BannerAdFooter.tsx  AdMob banner with graceful Expo Go fallback

lib/
  pieceLibrary.ts     13 piece shapes and their fixed colors
  gameLogic.ts        All pure game logic (placement, clears, scoring, generation)
  constants.ts        Responsive CELL_SIZE, board dimensions, color palette
  database.ts         expo-sqlite high score persistence

store/
  gameStore.ts        Zustand store — board, trayPieces, score, highScore, clearEvent

__tests__/
  pieceLibrary.test.ts   9 tests for piece definitions
  gameLogic.test.ts      39 tests for all pure game logic
```

---

## Game Rules

- 8×8 grid board
- 3 pieces shown in a tray at all times
- Drag a piece from the tray onto the board to place it
- Pieces have **fixed orientation** — no rotation
- A full row **or** column clears immediately
- The tray refills only when **all 3** pieces are placed
- Game over when no valid placement exists for any remaining tray piece

## Scoring

| Event | Points |
|---|---|
| Cell placed | +1 per cell |
| 1 line cleared | +10 bonus |
| 2 lines simultaneously | +30 bonus |
| 3+ lines simultaneously | +60 bonus |

Rows and columns both count — clearing 1 row + 1 column at once = 2-line bonus (+30 pts).

## Piece Generation

Pieces are not purely random. The generator:
1. Builds a **weighted pool** — small pieces (≤4 cells) get 2× weight when board occupancy exceeds 50%
2. Runs a **solvability check** before each piece is finalised — rerolls up to 10 attempts if no valid placement exists on the current board
3. Falls back to the 1×1 single block if all attempts fail

This guarantees the player always has a legal move when new pieces arrive.

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo`
- EAS CLI (for builds): `npm install -g eas-cli`

### Install

```bash
npm install
```

### Run (Expo Go)

```bash
npx expo start
```

> **Note:** AdMob banner ads require a native build and will not appear in Expo Go — the component silently returns `null`.

### Run Tests

```bash
npm test
npm run test:coverage
```

---

## Building with EAS

### Development build (enables ads + all native modules)

```bash
eas build --profile development --platform android
```

### Preview build (share with testers)

```bash
eas build --profile preview --platform android
```

### Production

```bash
eas build --profile production --platform android --auto-submit
```

---

## AdMob Configuration

| Setting | Value |
|---|---|
| Android App ID | `ca-app-pub-3406079100510997~5471178479` |
| Banner Unit ID | `ca-app-pub-3406079100510997/4294703880` |
| iOS App ID | *(not yet configured — replace placeholder in `app.json`)* |

In `__DEV__` builds the banner uses Google's public test ID automatically. Real IDs activate in production builds only.

---

## Architecture Notes

### Drag System

Shared values (`dragX`, `dragY`, `isDragging`, `activePieceIndex`) live in the game screen and are passed into `PieceTray`. Gesture callbacks update these on the **UI thread** for 60fps floating piece movement. Ghost cell calculation (`updateGhost`) runs on the **JS thread** via `runOnJS` — one-frame lag that is imperceptible for a ghost preview.

The floating piece renders in a full-screen `pointerEvents="none"` overlay via `Animated.View` + `useAnimatedStyle`. Ghost alignment uses `Math.floor` so the ghost snaps to the cell the piece top-left is **currently in**, matching the visual position exactly.

### State Flow

```
Home screen  →  newGame()        →  /game
/game        →  placeTrayPiece() →  board updates → clearEvent triggers flash
             →  gameOver = true  →  navigate /game-over
/game-over   →  newGame()        →  /game  (Play Again)
             →  router.replace('/') →  Home  (Exit)
```

### SQLite Persistence

High score is stored in `snapfill.db`. The DB is initialised once in `_layout.tsx` via the `RootInit` component. The Zustand store holds the `db` reference after first init so subsequent screens skip re-initialisation.
