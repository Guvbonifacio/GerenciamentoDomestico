// Carrega as tarefas do banco e aplica os filtros escolhidos.

import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";

import { completeTask, deleteTask, getAllTasks, reopenTask } from "@/db/tasks";
import type { RoomId, Task, TaskFilters } from "@/types/task";
import { getUrgency, matchesUrgency } from "@/utils/dates";

export interface TaskCounts {
  pending: number;
  completed: number;
  overdue: number;
  today: number;
  /** Tarefas pendentes por cômodo (para mostrar nos filtros). */
  byRoom: Record<RoomId, number>;
}

function countTasks(tasks: Task[]): TaskCounts {
  const counts: TaskCounts = {
    pending: 0,
    completed: 0,
    overdue: 0,
    today: 0,
    byRoom: { cozinha: 0, sala: 0, quarto: 0, banheiro: 0, area_servico: 0, varanda: 0, geral: 0 },
  };
  for (const task of tasks) {
    if (task.completed) {
      counts.completed++;
      continue;
    }
    counts.pending++;
    counts.byRoom[task.room]++;
    const urgency = getUrgency(task.dueDate);
    if (urgency === "overdue") counts.overdue++;
    if (urgency === "today") counts.today++;
  }
  return counts;
}

function applyFilters(tasks: Task[], filters: TaskFilters): Task[] {
  const filtered = tasks.filter((task) => {
    if (filters.status === "pending" && task.completed) return false;
    if (filters.status === "completed" && !task.completed) return false;
    if (filters.room !== "all" && task.room !== filters.room) return false;
    return matchesUrgency(task.dueDate, filters.urgency);
  });

  // Nas concluídas, mostra primeiro as concluídas mais recentemente.
  if (filters.status === "completed") {
    filtered.sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
  }
  return filtered;
}

/**
 * "regular" = tarefas do dia a dia (tela principal).
 * "annual"  = só as tarefas anuais (tela de tarefas anuais).
 */
export type TaskScope = "regular" | "annual";

export function useTasks(filters: TaskFilters, scope: TaskScope = "regular") {
  const db = useSQLiteContext();
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const tasks = await getAllTasks(db);
    // Separa as tarefas anuais das demais.
    setAllTasks(
      tasks.filter((t) => (scope === "annual") === (t.recurrence === "yearly"))
    );
    setLoading(false);
  }, [db, scope]);

  // Recarrega sempre que a tela volta a aparecer
  // (ex.: depois de criar ou editar uma tarefa).
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const complete = useCallback(
    async (task: Task) => {
      await completeTask(db, task);
      await refresh();
    },
    [db, refresh]
  );

  const reopen = useCallback(
    async (task: Task) => {
      await reopenTask(db, task.id);
      await refresh();
    },
    [db, refresh]
  );

  const remove = useCallback(
    async (task: Task) => {
      await deleteTask(db, task.id);
      await refresh();
    },
    [db, refresh]
  );

  const tasks = useMemo(() => applyFilters(allTasks, filters), [allTasks, filters]);
  const counts = useMemo(() => countTasks(allTasks), [allTasks]);

  return { tasks, counts, loading, refresh, complete, reopen, remove };
}
