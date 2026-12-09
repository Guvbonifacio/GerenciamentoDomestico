// Abre o banco SQLite e cria as tabelas na primeira execução.

import type { SQLiteDatabase } from "expo-sqlite";

/** Nome do arquivo do banco, salvo dentro do app no aparelho. */
export const DATABASE_NAME = "tarefas.db";

/**
 * Versão atual da estrutura do banco.
 * Sempre que mudarmos as tabelas no futuro, aumentamos este número
 * e adicionamos um novo bloco "if" em migrateDbIfNeeded.
 */
const DATABASE_VERSION = 1;

/**
 * Roda toda vez que o app abre. Cria as tabelas na primeira vez
 * e atualiza a estrutura quando houver uma versão nova.
 */
export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  // Modo WAL deixa leituras e gravações mais rápidas.
  await db.execAsync("PRAGMA journal_mode = WAL;");

  const result = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version;"
  );
  let currentVersion = result?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return; // Banco já está atualizado.
  }

  if (currentVersion === 0) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS tasks (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        title        TEXT    NOT NULL,
        notes        TEXT,
        room         TEXT    NOT NULL DEFAULT 'geral',
        recurrence   TEXT    NOT NULL DEFAULT 'none',
        due_date     TEXT,
        completed    INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        created_at   TEXT    NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks (completed);
      CREATE INDEX IF NOT EXISTS idx_tasks_due_date  ON tasks (due_date);
    `);
    currentVersion = 1;
  }

  // Exemplo para o futuro:
  // if (currentVersion === 1) {
  //   await db.execAsync("ALTER TABLE tasks ADD COLUMN priority INTEGER;");
  //   currentVersion = 2;
  // }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION};`);
}
