// Operações das tarefas no banco: criar, listar, editar, concluir e excluir.

import type { SQLiteDatabase } from "expo-sqlite";

import type { Recurrence, RoomId, Task, TaskInput } from "@/types/task";
import { getNextDueDate } from "@/utils/recurrence";

/** Formato de uma linha como ela vem do SQLite (nomes com "_"). */
interface TaskRow {
  id: number;
  title: string;
  notes: string | null;
  room: string;
  recurrence: string;
  due_date: string | null;
  completed: number;
  completed_at: string | null;
  created_at: string;
}

/** Converte a linha do banco para o tipo Task usado no app. */
function mapRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    notes: row.notes,
    room: row.room as RoomId,
    recurrence: row.recurrence as Recurrence,
    dueDate: row.due_date,
    completed: row.completed === 1,
    completedAt: row.completed_at,
    createdAt: row.created_at,
  };
}

/** Todas as tarefas: pendentes primeiro, depois por data (sem data no fim). */
export async function getAllTasks(db: SQLiteDatabase): Promise<Task[]> {
  const rows = await db.getAllAsync<TaskRow>(`
    SELECT * FROM tasks
    ORDER BY completed ASC,
             due_date IS NULL ASC,
             due_date ASC,
             created_at DESC
  `);
  return rows.map(mapRow);
}

export async function getTaskById(db: SQLiteDatabase, id: number): Promise<Task | null> {
  const row = await db.getFirstAsync<TaskRow>("SELECT * FROM tasks WHERE id = ?", id);
  return row ? mapRow(row) : null;
}

/** Cria uma tarefa e devolve o id gerado. */
export async function createTask(db: SQLiteDatabase, input: TaskInput): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO tasks (title, notes, room, recurrence, due_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    input.title.trim(),
    input.notes?.trim() || null,
    input.room,
    input.recurrence,
    input.dueDate,
    new Date().toISOString()
  );
  return result.lastInsertRowId;
}

export async function updateTask(db: SQLiteDatabase, id: number, input: TaskInput): Promise<void> {
  await db.runAsync(
    `UPDATE tasks
        SET title = ?, notes = ?, room = ?, recurrence = ?, due_date = ?
      WHERE id = ?`,
    input.title.trim(),
    input.notes?.trim() || null,
    input.room,
    input.recurrence,
    input.dueDate,
    id
  );
}

export async function deleteTask(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("DELETE FROM tasks WHERE id = ?", id);
}

/**
 * Marca a tarefa como concluída. Se ela for recorrente, cria
 * automaticamente a próxima ocorrência (pendente) com a nova data.
 * Tudo numa transação: ou faz as duas coisas, ou nenhuma.
 */
export async function completeTask(db: SQLiteDatabase, task: Task): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE tasks SET completed = 1, completed_at = ? WHERE id = ?",
      new Date().toISOString(),
      task.id
    );

    const nextDueDate = getNextDueDate(task.recurrence, task.dueDate);
    if (nextDueDate) {
      await createTask(db, {
        title: task.title,
        notes: task.notes,
        room: task.room,
        recurrence: task.recurrence,
        dueDate: nextDueDate,
      });
    }
  });
}

/** Desfaz a conclusão (volta a tarefa para pendente). */
export async function reopenTask(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync("UPDATE tasks SET completed = 0, completed_at = NULL WHERE id = ?", id);
}
