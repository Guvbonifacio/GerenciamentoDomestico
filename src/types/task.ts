// Tipos TypeScript do app: Task, Room e Recurrence.

/** Identificador de cada cômodo da casa. */
export type RoomId =
  | "cozinha"
  | "sala"
  | "quarto"
  | "banheiro"
  | "area_servico"
  | "varanda"
  | "geral";

/**
 * Frequência de repetição da tarefa. "none" = tarefa única.
 * "yearly" = tarefa anual (aparece só na lista de tarefas anuais).
 */
export type Recurrence = "none" | "daily" | "weekly" | "monthly" | "yearly";

/** Uma tarefa como ela fica salva no banco de dados. */
export interface Task {
  id: number;
  title: string;
  notes: string | null;
  room: RoomId;
  recurrence: Recurrence;
  /** Data de vencimento no formato "AAAA-MM-DD", ou null se não tiver data. */
  dueDate: string | null;
  completed: boolean;
  /** Data e hora em que foi concluída (formato ISO), ou null. */
  completedAt: string | null;
  /** Data e hora de criação (formato ISO). */
  createdAt: string;
}

/** Dados que o usuário preenche no formulário para criar ou editar. */
export type TaskInput = Pick<
  Task,
  "title" | "notes" | "room" | "recurrence" | "dueDate"
>;

/** Filtro por status. */
export type StatusFilter = "pending" | "completed" | "all";

/** Filtro por data/urgência. */
export type UrgencyFilter = "all" | "overdue" | "today" | "week" | "no_date";

/** Conjunto de filtros aplicados na tela principal. */
export interface TaskFilters {
  status: StatusFilter;
  room: RoomId | "all";
  urgency: UrgencyFilter;
}
