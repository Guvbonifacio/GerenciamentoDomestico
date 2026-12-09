// Tela para criar uma nova tarefa anual (abre como modal).

import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from "react-native";

import { TaskForm } from "@/components/TaskForm";
import { Spacing } from "@/constants/theme";
import { createTask } from "@/db/tasks";
import { useResponsive } from "@/hooks/useResponsive";
import type { TaskInput } from "@/types/task";

export default function NewAnnualTaskScreen() {
  const db = useSQLiteContext();
  const { horizontalPadding } = useResponsive();

  async function handleSubmit(input: TaskInput) {
    await createTask(db, input);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back(); // Fecha o modal; a lista recarrega sozinha.
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
        keyboardShouldPersistTaps="handled"
      >
        <TaskForm submitLabel="Adicionar tarefa anual" onSubmit={handleSubmit} annual />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 640, // No tablet, o formulário não estica além disso.
    alignSelf: "center",
    paddingVertical: Spacing.xl,
  },
});
