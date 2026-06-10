import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { PieceDef } from '@/lib/pieceLibrary';
import {
  createEmptyBoard,
  isValidPlacement,
  applyPiece,
  detectClears,
  applyClears,
  scoreForClears,
  isGameOver,
  generatePieceSet,
  type Board,
} from '@/lib/gameLogic';
import { loadHighScore, saveHighScore } from '@/lib/database';

export interface ClearEvent {
  rows: number[];
  cols: number[];
  id: number;
}

interface GameState {
  board: Board;
  trayPieces: (PieceDef | null)[];
  score: number;
  highScore: number;
  gameOver: boolean;
  clearEvent: ClearEvent | null;
  db: SQLiteDatabase | null;

  init: (db: SQLiteDatabase) => Promise<void>;
  newGame: () => void;
  placeTrayPiece: (pieceIndex: number, row: number, col: number) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  board: createEmptyBoard(),
  trayPieces: [null, null, null],
  score: 0,
  highScore: 0,
  gameOver: false,
  clearEvent: null,
  db: null,

  init: async (db: SQLiteDatabase) => {
    const hs = await loadHighScore(db);
    const board = createEmptyBoard();
    const tray = generatePieceSet(board);
    set({ db, board, trayPieces: tray, score: 0, highScore: hs, gameOver: false, clearEvent: null });
  },

  newGame: () => {
    const board = createEmptyBoard();
    set({
      board,
      trayPieces: generatePieceSet(board),
      score: 0,
      gameOver: false,
      clearEvent: null,
    });
  },

  placeTrayPiece: (pieceIndex: number, row: number, col: number) => {
    const { board, trayPieces, score, highScore, db } = get();
    const piece = trayPieces[pieceIndex];
    if (!piece) return;
    if (!isValidPlacement(board, piece, row, col)) return;

    let newBoard = applyPiece(board, piece, row, col);
    const clears = detectClears(newBoard);
    if (clears.count > 0) newBoard = applyClears(newBoard, clears.rows, clears.cols);

    const newScore = score + scoreForClears(piece.size, clears.count);

    const newTray = [...trayPieces] as (PieceDef | null)[];
    newTray[pieceIndex] = null;

    const allPlaced = newTray.every(p => p === null);
    const finalTray = allPlaced ? generatePieceSet(newBoard) : newTray;

    const over = isGameOver(newBoard, finalTray);
    const newHighScore = Math.max(newScore, highScore);

    if (newScore > highScore && db) {
      saveHighScore(db, newScore).catch(console.error);
    }

    set({
      board: newBoard,
      trayPieces: finalTray,
      score: newScore,
      highScore: newHighScore,
      gameOver: over,
      clearEvent: clears.count > 0
        ? { rows: clears.rows, cols: clears.cols, id: Date.now() }
        : null,
    });
  },
}));
