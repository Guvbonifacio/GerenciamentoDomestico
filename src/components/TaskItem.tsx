// Cartão de uma tarefa, com botão de concluir animado e feedback de vibração.

import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { RoomChip } from "@/components/RoomChip";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { Task } from "@/types/task";
import { formatDueDate, getUrgency } from "@/utils/dates";
import { getRecurrenceLabel } from "@/utils/recurrence";

/** Tempo (ms) que a animação de "concluído" fica visível antes de a lista atualizar. */
const COMPLETE_DELAY = 450;

interface TaskItemProps {
  task: Task;
  /** Concluir (se pendente) ou reabrir (se concluída). */
  onToggle: (task: Task) => void;
  /** Toque no cartão: abrir edição. */
  onPress: (task: Task) => void;
  /** Toque longo no cartão: excluir. */
  onLongPress: (task: Task) => void;
  /** Esconde data e recorrência (usado na lista anual, que já agrupa por mês). */
  hideSchedule?: boolean;
}

export function TaskItem({ task, onToggle, onPress, onLongPress, hideSchedule = false }: TaskItemProps) {
  const { colors } = useAppTheme();

  // "checked" muda na hora do toque, antes do banco, para a resposta ser imediata.
  const [checked, setChecked] = useState(task.completed);
  const checkScale = useSharedValue(1);
  const cardOpacity = useSharedValue(1);

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
  }));

  function handleToggle() {
    const willComplete = !checked;
    setChecked(willComplete);

    // "Pulinho" do círculo: cresce e volta ao tamanho normal.
    checkScale.value = withSequence(
      withSpring(1.35, { damping: 6, stiffness: 300 }),
      withSpring(1, { damping: 10, stiffness: 200 })
    );

    if (willComplete) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      cardOpacity.value = withTiming(0.5, { duration: COMPLETE_DELAY });
      // Espera a animação aparecer antes de salvar e tirar da lista.
      setTimeout(() => onToggle(task), COMPLETE_DELAY);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      cardOpacity.value = withTiming(1, { duration: 200 });
      onToggle(task);
    }
  }

  const urgency = task.completed ? "none" : getUrgency(task.dueDate);
  const dueColor =
    urgency === "overdue" ? colors.danger : urgency === "today" ? colors.warning : colors.textMuted;

  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(250)} style={cardStyle}>
      <Pressable
        onPress={() => onPress(task)}
        onLongPress={() => onLongPress(task)}
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          urgency === "overdue" && { borderLeftColor: colors.danger, borderLeftWidth: 4 },
          pressed && styles.pressed,
        ]}
      >
        <Pressable
          onPress={handleToggle}
          hitSlop={12}
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={checked ? "Marcar como pendente" : "Marcar como concluída"}
        >
          <Animated.View
            style={[
              styles.check,
              { borderColor: checked ? colors.success : colors.textMuted },
              checked && { backgroundColor: colors.success },
              checkStyle,
            ]}
          >
            {checked && <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />}
          </Animated.View>
        </Pressable>

        <View style={styles.body}>
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              { color: checked ? colors.textMuted : colors.text },
              checked && styles.titleDone,
            ]}
          >
            {task.title}
          </Text>

          {task.notes ? (
            <Text numberOfLines={1} style={[styles.notes, { color: colors.textMuted }]}>
              {task.notes}
            </Text>
          ) : null}

          <View style={styles.meta}>
            <RoomChip room={task.room} size="sm" />

            {task.dueDate && !hideSchedule ? (
              <View style={styles.metaItem}>
                <MaterialCommunityIcons
                  name={urgency === "overdue" ? "alert-circle-outline" : "calendar-blank-outline"}
                  size={14}
                  color={dueColor}
                />
                <Text style={[styles.metaText, { color: dueColor }]}>
                  {urgency === "overdue" ? "Atrasada · " : ""}
                  {formatDueDate(task.dueDate)}
                </Text>
              </View>
            ) : null}

            {task.recurrence !== "none" && !hideSchedule ? (
              <View style={styles.metaItem}>
                <MaterialCommunityIcons name="repeat" size={14} color={colors.textMuted} />
                <Text style={[styles.metaText, { color: colors.textMuted }]}>
                  {getRecurrenceLabel(task.recurrence)}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: {
    opacity: 0.85,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  titleDone: {
    textDecorationLine: "line-through",
  },
  notes: {
    fontSize: 13,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
