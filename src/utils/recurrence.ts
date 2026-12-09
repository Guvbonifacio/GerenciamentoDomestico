// Calcula a próxima data de uma tarefa recorrente (diária, semanal, mensal).

import type { IconName } from "@/constants/rooms";
import type { Recurrence } from "@/types/task";
import { addDays, endOfMonthKey, parseDateKey, toDateKey, todayKey } from "@/utils/dates";

export const RECURRENCE_OPTIONS: { value: Recurrence; label: string; icon: IconName }[] = [
  { value: "none", label: "Única", icon: "numeric-1-circle-outline" },
  { value: "daily", label: "Diária", icon: "calendar-today" },
  { value: "weekly", label: "Semanal", icon: "calendar-week" },
  { value: "monthly", label: "Mensal", icon: "calendar-month" },
];

export function getRecurrenceLabel(recurrence: Recurrence): string {
  if (recurrence === "yearly") return "Anual";
  return RECURRENCE_OPTIONS.find((o) => o.value === recurrence)?.label ?? "Única";
}

/**
 * Soma meses mantendo o dia. Se o mês não tiver esse dia
 * (ex.: 31 de fevereiro), usa o último dia do mês.
 */
function addMonths(key: string, months: number): string {
  const base = parseDateKey(key);
  const targetMonth = base.getMonth() + months;
  const lastDay = new Date(base.getFullYear(), targetMonth + 1, 0).getDate();
  return toDateKey(new Date(base.getFullYear(), targetMonth, Math.min(base.getDate(), lastDay)));
}

/**
 * Próxima data de vencimento depois de concluir a tarefa.
 * Sempre cai depois de hoje: se a tarefa estava muito atrasada,
 * pula as ocorrências que já passaram.
 * Retorna null para tarefas únicas.
 */
export function getNextDueDate(recurrence: Recurrence, dueDate: string | null): string | null {
  if (recurrence === "none") return null;

  const today = todayKey();
  const base = dueDate ?? today;

  let step = 1;
  let next = base;
  do {
    if (recurrence === "daily") next = addDays(base, step);
    else if (recurrence === "weekly") next = addDays(base, step * 7);
    else if (recurrence === "yearly") {
      // Anual: último dia do mesmo mês, no ano seguinte.
      const date = parseDateKey(base);
      next = endOfMonthKey(date.getFullYear() + step, date.getMonth());
    } else next = addMonths(base, step);
    step++;
  } while (next <= today);

  return next;
}
