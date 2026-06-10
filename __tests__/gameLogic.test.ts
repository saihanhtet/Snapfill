import {
  GRID_SIZE,
  createEmptyBoard,
  isValidPlacement,
  applyPiece,
  detectClears,
  applyClears,
  scoreForClears,
  hasValidPlacement,
  isGameOver,
  boardOccupancy,
  pieceWeight,
  generatePieceSet,
} from '@/lib/gameLogic';
import { PIECES } from '@/lib/pieceLibrary';

const single = PIECES.find(p => p.id === 'single')!;
const h2 = PIECES.find(p => p.id === 'h2')!;
const h3 = PIECES.find(p => p.id === 'h3')!;
const v3 = PIECES.find(p => p.id === 'v3')!;
const sq2 = PIECES.find(p => p.id === 'sq2')!;
const rect23 = PIECES.find(p => p.id === 'rect23')!;

// ──────────────────────────────────────────────
// createEmptyBoard
// ──────────────────────────────────────────────
describe('createEmptyBoard', () => {
  test('returns 8×8 grid of zeros', () => {
    const b = createEmptyBoard();
    expect(b.length).toBe(GRID_SIZE);
    expect(b[0].length).toBe(GRID_SIZE);
    expect(b.flat().every(v => v === 0)).toBe(true);
  });
});

// ──────────────────────────────────────────────
// isValidPlacement
// ──────────────────────────────────────────────
describe('isValidPlacement', () => {
  test('single fits anywhere on empty board', () => {
    const b = createEmptyBoard();
    expect(isValidPlacement(b, single, 0, 0)).toBe(true);
    expect(isValidPlacement(b, single, 7, 7)).toBe(true);
  });

  test('rejects out-of-bounds placement', () => {
    const b = createEmptyBoard();
    expect(isValidPlacement(b, h3, 0, 6)).toBe(false);  // cols 6,7,8 – col 8 OOB
    expect(isValidPlacement(b, v3, 6, 0)).toBe(false);   // rows 6,7,8 – row 8 OOB
  });

  test('rejects overlapping occupied cell', () => {
    const b = applyPiece(createEmptyBoard(), single, 3, 3);
    expect(isValidPlacement(b, single, 3, 3)).toBe(false);
  });

  test('adjacent placement is valid', () => {
    const b = applyPiece(createEmptyBoard(), single, 3, 3);
    expect(isValidPlacement(b, single, 3, 4)).toBe(true);
  });

  test('h3 at column 5 is valid (last cell at col 7)', () => {
    const b = createEmptyBoard();
    expect(isValidPlacement(b, h3, 0, 5)).toBe(true);
  });
});

// ──────────────────────────────────────────────
// applyPiece
// ──────────────────────────────────────────────
describe('applyPiece', () => {
  test('sets correct cells to colorIndex', () => {
    const b = applyPiece(createEmptyBoard(), h2, 0, 0);
    expect(b[0][0]).toBe(h2.colorIndex);
    expect(b[0][1]).toBe(h2.colorIndex);
    expect(b[0][2]).toBe(0);
  });

  test('does not mutate the original board', () => {
    const b = createEmptyBoard();
    applyPiece(b, single, 0, 0);
    expect(b[0][0]).toBe(0);
  });
});

// ──────────────────────────────────────────────
// detectClears
// ──────────────────────────────────────────────
describe('detectClears', () => {
  test('no clears on empty board', () => {
    expect(detectClears(createEmptyBoard()).count).toBe(0);
  });

  test('detects full row', () => {
    const b = createEmptyBoard();
    for (let c = 0; c < GRID_SIZE; c++) b[0][c] = 1;
    const result = detectClears(b);
    expect(result.rows).toEqual([0]);
    expect(result.cols).toHaveLength(0);
    expect(result.count).toBe(1);
  });

  test('detects full column', () => {
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++) b[r][0] = 1;
    const result = detectClears(b);
    expect(result.cols).toEqual([0]);
    expect(result.rows).toHaveLength(0);
    expect(result.count).toBe(1);
  });

  test('detects simultaneous row + column clear', () => {
    const b = createEmptyBoard();
    for (let c = 0; c < GRID_SIZE; c++) b[0][c] = 1; // full row 0
    for (let r = 0; r < GRID_SIZE; r++) b[r][0] = 1; // full col 0 (overlaps [0][0])
    const result = detectClears(b);
    expect(result.rows).toContain(0);
    expect(result.cols).toContain(0);
    expect(result.count).toBe(2);
  });

  test('detects 2 simultaneous rows', () => {
    const b = createEmptyBoard();
    for (let c = 0; c < GRID_SIZE; c++) {
      b[0][c] = 1;
      b[1][c] = 1;
    }
    const result = detectClears(b);
    expect(result.rows).toHaveLength(2);
    expect(result.count).toBe(2);
  });
});

// ──────────────────────────────────────────────
// applyClears
// ──────────────────────────────────────────────
describe('applyClears', () => {
  test('zeroes cleared rows', () => {
    const b = createEmptyBoard();
    for (let c = 0; c < GRID_SIZE; c++) b[0][c] = 1;
    const cleared = applyClears(b, [0], []);
    expect(cleared[0].every(v => v === 0)).toBe(true);
  });

  test('zeroes cleared columns', () => {
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++) b[r][2] = 1;
    const cleared = applyClears(b, [], [2]);
    expect(cleared.every(row => row[2] === 0)).toBe(true);
  });

  test('does not mutate original', () => {
    const b = createEmptyBoard();
    for (let c = 0; c < GRID_SIZE; c++) b[0][c] = 1;
    applyClears(b, [0], []);
    expect(b[0][0]).toBe(1);
  });
});

// ──────────────────────────────────────────────
// scoreForClears
// ──────────────────────────────────────────────
describe('scoreForClears', () => {
  test('cells only, no line clear', () => {
    expect(scoreForClears(4, 0)).toBe(4);
  });

  test('1 line = cells + 10', () => {
    expect(scoreForClears(4, 1)).toBe(14);
  });

  test('2 lines = cells + 30', () => {
    expect(scoreForClears(4, 2)).toBe(34);
  });

  test('3 lines = cells + 60', () => {
    expect(scoreForClears(4, 3)).toBe(64);
  });

  test('4 lines = cells + 60 (capped at 3-line bonus)', () => {
    expect(scoreForClears(6, 4)).toBe(66);
  });

  test('1 row + 1 col simultaneously = 2-line bonus (30pts)', () => {
    expect(scoreForClears(1, 2)).toBe(31);
  });
});

// ──────────────────────────────────────────────
// hasValidPlacement
// ──────────────────────────────────────────────
describe('hasValidPlacement', () => {
  test('single always fits on non-full board', () => {
    const b = createEmptyBoard();
    expect(hasValidPlacement(b, single)).toBe(true);
  });

  test('returns false when board is full', () => {
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE; c++) b[r][c] = 1;
    expect(hasValidPlacement(b, single)).toBe(false);
  });

  test('rect23 (2×3) cannot fit on single-row gap', () => {
    // Fill all but 1 row completely, leave row 7 empty but board is 8 wide, piece is 3 wide
    const b = createEmptyBoard();
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < GRID_SIZE; c++) b[r][c] = 1;
    // row 7 is empty — rect23 needs 2 rows, so no valid placement
    expect(hasValidPlacement(b, rect23)).toBe(false);
  });
});

// ──────────────────────────────────────────────
// isGameOver
// ──────────────────────────────────────────────
describe('isGameOver', () => {
  test('not game over on empty board', () => {
    expect(isGameOver(createEmptyBoard(), [single, h2, v3])).toBe(false);
  });

  test('null pieces do not prevent game over', () => {
    // Board completely full, tray has one null and two pieces that can't fit
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE; c++) b[r][c] = 1;
    expect(isGameOver(b, [null, single, null])).toBe(true);
  });

  test('game not over if one piece still fits', () => {
    // Fill all except cell [7][7]
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE; c++) {
        if (r === 7 && c === 7) continue;
        b[r][c] = 1;
      }
    expect(isGameOver(b, [single, null, null])).toBe(false);
  });
});

// ──────────────────────────────────────────────
// boardOccupancy
// ──────────────────────────────────────────────
describe('boardOccupancy', () => {
  test('empty board = 0', () => {
    expect(boardOccupancy(createEmptyBoard())).toBe(0);
  });

  test('full board = 1', () => {
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE; c++) b[r][c] = 1;
    expect(boardOccupancy(b)).toBe(1);
  });

  test('half-filled = 0.5', () => {
    const b = createEmptyBoard();
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE / 2; c++) b[r][c] = 1;
    expect(boardOccupancy(b)).toBe(0.5);
  });
});

// ──────────────────────────────────────────────
// pieceWeight
// ──────────────────────────────────────────────
describe('pieceWeight', () => {
  test('low occupancy: weight equals base weight', () => {
    expect(pieceWeight(single, 0)).toBe(single.weight);
    expect(pieceWeight(rect23, 0)).toBe(rect23.weight);
  });

  test('high occupancy (>0.5): small pieces (size≤4) get 2× weight', () => {
    expect(pieceWeight(single, 0.6)).toBe(single.weight * 2);
    expect(pieceWeight(sq2, 0.6)).toBe(sq2.weight * 2);
  });

  test('high occupancy (>0.5): large pieces (size>4) get 0.5× weight (min 1)', () => {
    const w = pieceWeight(rect23, 0.6);
    expect(w).toBe(Math.max(1, rect23.weight * 0.5));
  });

  test('occupancy exactly 0.5 is not high occupancy', () => {
    expect(pieceWeight(single, 0.5)).toBe(single.weight);
  });
});

// ──────────────────────────────────────────────
// generatePieceSet
// ──────────────────────────────────────────────
describe('generatePieceSet', () => {
  test('always returns exactly 3 pieces', () => {
    const result = generatePieceSet(createEmptyBoard());
    expect(result.length).toBe(3);
  });

  test('all returned pieces have valid placements on empty board', () => {
    const b = createEmptyBoard();
    const pieces = generatePieceSet(b);
    for (const p of pieces) {
      expect(hasValidPlacement(b, p)).toBe(true);
    }
  });

  test('uses deterministic random: seed with Math.random mock', () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0);
    const pieces = generatePieceSet(createEmptyBoard());
    expect(pieces.length).toBe(3);
    spy.mockRestore();
  });

  test('falls back to single piece if no placement found after attempts', () => {
    // Near-full board – single still fits in remaining cell
    const b = createEmptyBoard();
    // Fill all but [7][7]
    for (let r = 0; r < GRID_SIZE; r++)
      for (let c = 0; c < GRID_SIZE; c++) {
        if (r === 7 && c === 7) continue;
        b[r][c] = 1;
      }
    const pieces = generatePieceSet(b);
    // Each generated piece must have a valid placement (single fits at [7][7])
    for (const p of pieces) {
      expect(hasValidPlacement(b, p)).toBe(true);
    }
  });
});
