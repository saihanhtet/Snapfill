import { PIECES, type PieceDef } from './pieceLibrary';

export const GRID_SIZE = 8;
export type Board = number[][];

export function createEmptyBoard(): Board {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

export function isValidPlacement(
  board: Board,
  piece: PieceDef,
  row: number,
  col: number,
): boolean {
  const { shape } = piece;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const br = row + r;
      const bc = col + c;
      if (br < 0 || br >= GRID_SIZE || bc < 0 || bc >= GRID_SIZE) return false;
      if (board[br][bc] !== 0) return false;
    }
  }
  return true;
}

export function applyPiece(
  board: Board,
  piece: PieceDef,
  row: number,
  col: number,
): Board {
  const next = board.map(r => [...r]);
  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        next[row + r][col + c] = piece.colorIndex;
      }
    }
  }
  return next;
}

export interface ClearResult {
  rows: number[];
  cols: number[];
  count: number;
}

export function detectClears(board: Board): ClearResult {
  const rows: number[] = [];
  const cols: number[] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    if (board[r].every(v => v !== 0)) rows.push(r);
  }
  for (let c = 0; c < GRID_SIZE; c++) {
    if (board.every(row => row[c] !== 0)) cols.push(c);
  }
  return { rows, cols, count: rows.length + cols.length };
}

export function applyClears(board: Board, rows: number[], cols: number[]): Board {
  const next = board.map(r => [...r]);
  for (const r of rows) next[r] = Array(GRID_SIZE).fill(0);
  for (const c of cols) {
    for (let r = 0; r < GRID_SIZE; r++) next[r][c] = 0;
  }
  return next;
}

export function scoreForClears(cellsPlaced: number, lineCount: number): number {
  let bonus = 0;
  if (lineCount === 1) bonus = 10;
  else if (lineCount === 2) bonus = 30;
  else if (lineCount >= 3) bonus = 60;
  return cellsPlaced + bonus;
}

export function hasValidPlacement(board: Board, piece: PieceDef): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (isValidPlacement(board, piece, r, c)) return true;
    }
  }
  return false;
}

export function isGameOver(board: Board, pieces: (PieceDef | null)[]): boolean {
  return pieces.every(p => p === null || !hasValidPlacement(board, p));
}

export function boardOccupancy(board: Board): number {
  const filled = board.flat().filter(v => v !== 0).length;
  return filled / (GRID_SIZE * GRID_SIZE);
}

export function pieceWeight(piece: PieceDef, occupancy: number): number {
  if (occupancy > 0.5) {
    return piece.size <= 4 ? piece.weight * 2 : Math.max(1, piece.weight * 0.5);
  }
  return piece.weight;
}

export function generatePieceSet(board: Board, maxAttempts = 10): PieceDef[] {
  const occ = boardOccupancy(board);
  const pool = PIECES as PieceDef[];
  const weights = pool.map(p => pieceWeight(p, occ));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  function pick(): PieceDef {
    let rnd = Math.random() * totalWeight;
    for (let i = 0; i < pool.length; i++) {
      rnd -= weights[i];
      if (rnd <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  const result: PieceDef[] = [];
  for (let i = 0; i < 3; i++) {
    let chosen: PieceDef | null = null;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const candidate = pick();
      if (hasValidPlacement(board, candidate)) {
        chosen = candidate;
        break;
      }
    }
    result.push(chosen ?? pool[0]);
  }
  return result;
}
