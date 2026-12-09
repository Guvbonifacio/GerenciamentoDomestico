// Lista de tarefas anuais, agrupadas por mês.

import { useMemo } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/EmptyState";
import { TaskItem } from "@/components/TaskItem";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTasks } from "@/hooks/useTasks";
import type { Task, TaskFilters } from "@/types/task";
import { formatMonthYear, getUrgency } from "@/utils/dates";

/** Na lista anual mostramos só as pendentes (ao concluir, a do ano seguinte já aparece). */
const FILTERS: TaskFilters = { status: "pending", room: "all", urgency: "all" };

export default function AnnualTasksScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { horizontalPadding } = useResponsive();
  const { tasks, loading, complete, reopen, remove } = useTasks(FILTERS, "annual");

  // Agrupa por mês do prazo ("2027-03"), em ordem cronológica.
  const groups = useMemo(() => {
    const sorted = [...tasks].sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
    const map = new Map<string, Task[]>();
    for (const task of sorted) {
      const key = (task.dueDate ?? "").slice(0, 7);
      map.set(key, [...(map.get(key) ?? []), task]);
    }
    return [...map.values()].map((list) => ({
      key: list[0].dueDate ?? "",
      label: list[0].dueDate ? formatMonthYear(list[0].dueDate) : "Sem mês",
      tasks: list,
    }));
  }, [tasks]);

  function handleToggle(task: Task) {
    if (task.completed) reopen(task);
    else complete(task);
  }

  function handleDelete(task: Task) {
    Alert.alert("Excluir tarefa?", `"${task.title}" será apagada permanentemente.`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => remove(task) },
    ]);
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <Text style={[styles.intro, { color: colors.textMuted }]}>
          Tarefas que acontecem uma vez por ano. Ao concluir, ela volta automaticamente no mesmo
          mês do ano seguinte.
        </Text>

        {!loading && groups.length === 0 && (
          <EmptyState
            icon="calendar-star"
            title="Nenhuma tarefa anual"
            message="Toque no + para adicionar, por exemplo, limpar a caixa d'água ou trocar o filtro do ar."
          />
        )}

        {groups.map((group) => {
          const overdue = getUrgency(group.key) === "overdue";
          return (
            <View
              key={group.key}
              style={[styles.month, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.monthHeader}>
                <MaterialCommunityIcons
                  name={overdue ? "alert-circle-outline" : "calendar-month-outline"}
                  size={18}
                  color={overdue ? colors.danger : colors.primary}
                />
                <Text style={[styles.monthTitle, { color: overdue ? colors.danger : colors.text }]}>
                  {group.label}
                  {overdue ? " · atrasada" : ""}
                </Text>
              </View>
              {group.tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  hideSchedule
                  onToggle={handleToggle}
                  onPress={(t) =>
                    router.push({ pathname: "/task/[id]", params: { id: String(t.id) } })
                  }
                  onLongPress={handleDelete}
                />
              ))}
            </View>
          );
        })}
      </ScrollView>

      <Pressable
        onPress={() => router.push("/annual/new")}
        accessibilityRole="button"
        accessibilityLabel="Nova tarefa anual"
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
  },
  content: {
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
  intro: {
    fontSize: 14,
    lineHeight: 20,
  },
  month: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  monthTitle: {
    fontSize: 17,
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
