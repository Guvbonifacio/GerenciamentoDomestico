// Tela para editar uma tarefa existente.

import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { EmptyState } from "@/components/EmptyState";
import { TaskForm } from "@/components/TaskForm";
import { Spacing } from "@/constants/theme";
import { deleteTask, getTaskById, updateTask } from "@/db/tasks";
import { useAppTheme } from "@/hooks/useAppTheme";
import { useResponsive } from "@/hooks/useResponsive";
import type { Task, TaskInput } from "@/types/task";

export default function EditTaskScreen() {
  const db = useSQLiteContext();
  const { colors } = useAppTheme();
  const { horizontalPadding } = useResponsive();

  // O id vem da rota: /task/5 → id = "5".
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);

  // undefined = carregando, null = não encontrada.
  const [task, setTask] = useState<Task | null | undefined>(undefined);

  useEffect(() => {
    getTaskById(db, taskId).then(setTask);
  }, [db, taskId]);

  async function handleSubmit(input: TaskInput) {
    await updateTask(db, taskId, input);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  }

  function handleDelete() {
    if (!task) return;
    Alert.alert("Excluir tarefa?", `"${task.title}" será apagada permanentemente.`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteTask(db, taskId);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  }

  if (task === undefined) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (task === null) {
    return (
      <EmptyState
        icon="file-question-outline"
        title="Tarefa não encontrada"
        message="Ela pode ter sido excluída."
      />
    );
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
        <TaskForm
          initialValues={{
            title: task.title,
            notes: task.notes,
            room: task.room,
            recurrence: task.recurrence,
            dueDate: task.dueDate,
          }}
          submitLabel="Salvar alterações"
          onSubmit={handleSubmit}
          onDelete={handleDelete}
          annual={task.recurrence === "yearly"}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingVertical: Spacing.xl,
  },
});
