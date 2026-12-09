// Formatação de datas e classificação de urgência (atrasada, hoje, em breve).

import type { UrgencyFilter } from "@/types/task";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const MONTH_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/** Converte um Date para o texto "AAAA-MM-DD" (no fuso do aparelho). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Converte "AAAA-MM-DD" de volta para Date (meia-noite, horário local). */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Data de hoje como "AAAA-MM-DD". */
export function todayKey(): string {
  return toDateKey(new Date());
}

/** Soma (ou subtrai) dias de uma data "AAAA-MM-DD". */
export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Diferença em dias entre a data e hoje (negativo = no passado). */
export function daysFromToday(key: string): number {
  const ms = parseDateKey(key).getTime() - parseDateKey(todayKey()).getTime();
  return Math.round(ms / 86_400_000);
}

export type Urgency = "overdue" | "today" | "soon" | "later" | "none";

/** Classifica a tarefa pela data: atrasada, hoje, próximos 7 dias, depois ou sem data. */
export function getUrgency(dueDate: string | null): Urgency {
  if (!dueDate) return "none";
  const diff = daysFromToday(dueDate);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= 7) return "soon";
  return "later";
}

/** Diz se a data da tarefa combina com o filtro de urgência escolhido. */
export function matchesUrgency(dueDate: string | null, filter: UrgencyFilter): boolean {
  const urgency = getUrgency(dueDate);
  switch (filter) {
    case "all":
      return true;
    case "overdue":
      return urgency === "overdue";
    case "today":
      return urgency === "today";
    case "week":
      return urgency === "today" || urgency === "soon";
    case "no_date":
      return urgency === "none";
  }
}

/** Texto amigável: "Hoje", "Amanhã", "Ontem" ou "seg, 15 dez". */
export function formatDueDate(key: string): string {
  const diff = daysFromToday(key);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";

  const date = parseDateKey(key);
  const base = `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`;
  // Mostra o ano só se for diferente do ano atual.
  return date.getFullYear() === new Date().getFullYear()
    ? base
    : `${base} ${date.getFullYear()}`;
}

/** Último dia do mês (month: 0 = janeiro ... 11 = dezembro) como "AAAA-MM-DD". */
export function endOfMonthKey(year: number, month: number): string {
  return toDateKey(new Date(year, month + 1, 0));
}

/**
 * Prazo de uma tarefa anual: último dia do mês escolhido, na próxima
 * vez que esse mês acontecer (este ano, se ainda não passou; senão, o ano que vem).
 */
export function annualDueDate(month: number): string {
  const now = new Date();
  const year = month >= now.getMonth() ? now.getFullYear() : now.getFullYear() + 1;
  return endOfMonthKey(year, month);
}

/** "Março 2027" a partir de "2027-03-31". */
export function formatMonthYear(key: string): string {
  const date = parseDateKey(key);
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}
