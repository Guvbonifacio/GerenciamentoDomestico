// Tela principal: lista de tarefas com filtros e botão para criar.

import { useMemo, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { RoomSection } from "@/components/RoomSection";
import { TaskItem } from "@/components/TaskItem";
import { getRoom, ROOMS } from "@/constants/rooms";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTasks, type TaskCounts } from "@/hooks/useTasks";
import type { RoomId, Task, TaskFilters } from "@/types/task";

const DEFAULT_FILTERS: TaskFilters = { status: "pending", room: "all", urgency: "all" };

const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

/** Resumo do dia: data de hoje + contadores. */
function Summary({ counts }: { counts: TaskCounts }) {
  const { colors } = useAppTheme();
  const now = new Date();
  const dateText = `${WEEKDAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`;

  let status = "Nenhuma tarefa pendente 🎉";
  if (counts.pending > 0) {
    status = `${counts.pending} pendente${counts.pending > 1 ? "s" : ""}`;
    if (counts.overdue > 0) status += ` · ${counts.overdue} atrasada${counts.overdue > 1 ? "s" : ""}`;
    if (counts.today > 0) status += ` · ${counts.today} para hoje`;
  }

  return (
    <View style={styles.summary}>
      <Text style={[styles.summaryDate, { color: colors.textMuted }]}>{dateText}</Text>
      <Text style={[styles.summaryStatus, { color: counts.overdue ? colors.danger : colors.text }]}>
        {status}
      </Text>
    </View>
  );
}

/** Mensagem da lista vazia, de acordo com os filtros ativos. */
function emptyMessage(filters: TaskFilters): { title: string; message: string } {
  const where = filters.room === "all" ? "" : ` em ${getRoom(filters.room).label}`;
  if (filters.status === "completed") {
    return { title: "Nada concluído ainda", message: `As tarefas concluídas${where} aparecem aqui.` };
  }
  if (filters.urgency !== "all" || filters.room !== "all") {
    return { title: "Nada por aqui", message: `Nenhuma tarefa${where} com esses filtros.` };
  }
  return { title: "Tudo em ordem!", message: "Toque no botão + para adicionar sua primeira tarefa." };
}

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showSidebar, listColumns, contentMaxWidth, horizontalPadding } = useResponsive();

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const { tasks, counts, loading, complete, reopen, remove } = useTasks(filters);

  function handleToggle(task: Task) {
    if (task.completed) reopen(task);
    else complete(task);
  }

  function handleOpen(task: Task) {
    router.push({ pathname: "/task/[id]", params: { id: String(task.id) } });
  }

  function handleDelete(task: Task) {
    Alert.alert("Excluir tarefa?", `"${task.title}" será apagada permanentemente.`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => remove(task) },
    ]);
  }

  const empty = emptyMessage(filters);

  // Agrupa as tarefas por cômodo, na mesma ordem da lista ROOMS.
  const groups = useMemo(() => {
    const byRoom = new Map<RoomId, Task[]>();
    for (const task of tasks) {
      const list = byRoom.get(task.room) ?? [];
      list.push(task);
      byRoom.set(task.room, list);
    }
    return ROOMS.filter((room) => byRoom.has(room.id)).map((room) => ({
      room: room.id,
      tasks: byRoom.get(room.id)!,
    }));
  }, [tasks]);

  const list = (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[
        styles.listContent,
        { paddingHorizontal: horizontalPadding, paddingBottom: insets.bottom + 100 },
      ]}
    >
      {!showSidebar && (
        <View style={styles.header}>
          <Summary counts={counts} />
          <FilterBar filters={filters} onChange={setFilters} counts={counts} />
        </View>
      )}

      {!loading && groups.length === 0 && (
        <EmptyState
          icon={filters.status === "completed" ? "history" : "broom"}
          title={empty.title}
          message={empty.message}
        />
      )}

      {/* Um container por cômodo */}
      {groups.map((group) => (
        <RoomSection
          key={group.room}
          room={group.room}
          count={group.tasks.length}
          columns={listColumns}
        >
          {group.tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onPress={handleOpen}
              onLongPress={handleDelete}
            />
          ))}
        </RoomSection>
      ))}
    </ScrollView>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.content, { maxWidth: contentMaxWidth }]}>
        {showSidebar ? (
          // Tablet: filtros numa coluna lateral fixa + lista ao lado.
          <View style={styles.row}>
            <ScrollView
              style={[styles.sidebar, { borderRightColor: colors.border }]}
              contentContainerStyle={{ padding: horizontalPadding, gap: Spacing.xl }}
              contentInsetAdjustmentBehavior="automatic"
            >
              <Summary counts={counts} />
              <FilterBar filters={filters} onChange={setFilters} counts={counts} layout="vertical" />
            </ScrollView>
            <View style={styles.flex}>{list}</View>
          </View>
        ) : (
          list
        )}
      </View>

      {/* Botão flutuante "+" */}
      <Pressable
        onPress={() => router.push("/task/new")}
        accessibilityRole="button"
        accessibilityLabel="Nova tarefa"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + Spacing.xl,
            right: Spacing.xl + insets.right,
            transform: [{ scale: pressed ? 0.94 : 1 }],
          },
        ]}
      >
        <MaterialCommunityIcons name="plus" size={30} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
  },
  content: {
    flex: 1,
    width: "100%",
  },
  row: {
    flex: 1,
    flexDirection: "row",
  },
  flex: {
    flex: 1,
  },
  sidebar: {
    width: 320,
    flexGrow: 0,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  header: {
    gap: Spacing.lg,
  },
  listContent: {
    paddingTop: Spacing.md,
    gap: Spacing.lg,
  },
  summary: {
    gap: 2,
  },
  summaryDate: {
    fontSize: 14,
    fontWeight: "500",
  },
  summaryStatus: {
    fontSize: 20,
    fontWeight: "700",
  },
  fab: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
