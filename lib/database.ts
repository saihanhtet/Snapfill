import type { SQLiteDatabase } from 'expo-sqlite';

const INIT_SQL = `
  CREATE TABLE IF NOT EXISTS scores (
    key TEXT PRIMARY KEY,
    value INTEGER NOT NULL DEFAULT 0
  );
  INSERT OR IGNORE INTO scores (key, value) VALUES ('high_score', 0);
`;

export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(INIT_SQL);
}

export async function loadHighScore(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ value: number }>(
    'SELECT value FROM scores WHERE key = ?',
    ['high_score'],
  );
  return row?.value ?? 0;
}

export async function saveHighScore(db: SQLiteDatabase, score: number): Promise<void> {
  await db.runAsync(
    'UPDATE scores SET value = ? WHERE key = ? AND ? > (SELECT value FROM scores WHERE key = ?)',
    [score, 'high_score', score, 'high_score'],
  );
}
