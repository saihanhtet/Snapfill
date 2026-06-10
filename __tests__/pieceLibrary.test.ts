import { PIECES, PIECE_COLORS } from '@/lib/pieceLibrary';

describe('pieceLibrary', () => {
  test('every piece has a valid colorIndex', () => {
    for (const piece of PIECES) {
      expect(piece.colorIndex).toBeGreaterThanOrEqual(1);
      expect(piece.colorIndex).toBeLessThan(PIECE_COLORS.length);
    }
  });

  test('every piece size matches its shape cell count', () => {
    for (const piece of PIECES) {
      const actual = piece.shape.flat().filter(Boolean).length;
      expect(actual).toBe(piece.size);
    }
  });

  test('every piece weight is positive', () => {
    for (const piece of PIECES) {
      expect(piece.weight).toBeGreaterThan(0);
    }
  });

  test('every piece shape is rectangular (rows same length)', () => {
    for (const piece of PIECES) {
      const colCount = piece.shape[0].length;
      for (const row of piece.shape) {
        expect(row.length).toBe(colCount);
      }
    }
  });

  test('every piece id is unique', () => {
    const ids = PIECES.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('PIECE_COLORS index 0 is transparent', () => {
    expect(PIECE_COLORS[0]).toBe('transparent');
  });

  test('has exactly 13 pieces', () => {
    expect(PIECES.length).toBe(13);
  });

  test('single piece is 1×1', () => {
    const single = PIECES.find(p => p.id === 'single');
    expect(single?.shape).toEqual([[true]]);
    expect(single?.size).toBe(1);
  });

  test('sq2 piece is 2×2', () => {
    const sq2 = PIECES.find(p => p.id === 'sq2');
    expect(sq2?.shape.length).toBe(2);
    expect(sq2?.shape[0].length).toBe(2);
    expect(sq2?.size).toBe(4);
  });
});
