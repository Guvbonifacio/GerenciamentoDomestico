// Formulário de tarefa (título, cômodo, recorrência, data), usado nas telas de criar e editar.

import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { RoomChip } from "@/components/RoomChip";
import { ROOMS } from "@/constants/rooms";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { TaskInput } from "@/types/task";
import {
  addDays,
  annualDueDate,
  formatDueDate,
  MONTH_SHORT,
  parseDateKey,
  toDateKey,
  todayKey,
} from "@/utils/dates";
import { RECURRENCE_OPTIONS } from "@/utils/recurrence";

interface TaskFormProps {
  /** Valores iniciais (na edição). Se vazio, começa um formulário novo. */
  initialValues?: TaskInput;
  submitLabel: string;
  onSubmit: (input: TaskInput) => void | Promise<void>;
  /** Se informado, mostra o botão "Excluir tarefa" (tela de edição). */
  onDelete?: () => void;
  /** Tarefa anual: troca "Repetir" e "Data" pela escolha do mês. */
  annual?: boolean;
}

const EMPTY_TASK: TaskInput = {
  title: "",
  notes: null,
  room: "geral",
  recurrence: "none",
  dueDate: null,
};

export function TaskForm({
  initialValues = EMPTY_TASK,
  submitLabel,
  onSubmit,
  onDelete,
  annual = false,
}: TaskFormProps) {
  const { colors, isDark } = useAppTheme();

  const [title, setTitle] = useState(initialValues.title);
  const [notes, setNotes] = useState(initialValues.notes ?? "");
  const [room, setRoom] = useState(initialValues.room);
  const [recurrence, setRecurrence] = useState(initialValues.recurrence);
  const [dueDate, setDueDate] = useState(initialValues.dueDate);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  // Mês da tarefa anual (0 = janeiro). Começa no mês salvo ou no mês atual.
  const initialMonth = initialValues.dueDate
    ? parseDateKey(initialValues.dueDate).getMonth()
    : new Date().getMonth();
  const [month, setMonth] = useState(initialMonth);

  const canSave = title.trim().length > 0 && !saving;

  // Atalhos rápidos de data.
  const today = todayKey();
  const quickDates: { label: string; value: string | null }[] = [
    { label: "Sem data", value: null },
    { label: "Hoje", value: today },
    { label: "Amanhã", value: addDays(today, 1) },
    { label: "Em 1 semana", value: addDays(today, 7) },
  ];
  // Data escolhida no calendário (que não é um dos atalhos acima).
  const isCustomDate = dueDate !== null && !quickDates.some((q) => q.value === dueDate);

  async function handleSubmit() {
    if (!canSave) return;
    setSaving(true);
    try {
      if (annual) {
        // Se o mês não mudou, mantém o prazo que já estava salvo.
        const keepDate = initialValues.dueDate && month === initialMonth;
        await onSubmit({
          title: title.trim(),
          notes: notes.trim() || null,
          room,
          recurrence: "yearly",
          dueDate: keepDate ? initialValues.dueDate : annualDueDate(month),
        });
      } else {
        await onSubmit({
          title: title.trim(),
          notes: notes.trim() || null,
          room,
          recurrence,
          dueDate,
        });
      }
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
  ];

  return (
    <View style={styles.form}>
      {/* Título */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>TAREFA</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={annual ? "Ex.: Limpar a caixa d'água" : "Ex.: Lavar a louça"}
          placeholderTextColor={colors.textMuted}
          style={[inputStyle, styles.titleInput]}
          autoFocus={!initialValues.title}
          returnKeyType="done"
          maxLength={120}
        />
      </View>

      {/* Cômodo */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>CÔMODO</Text>
        <View style={styles.wrapRow}>
          {ROOMS.map((r) => (
            <RoomChip key={r.id} room={r.id} selected={room === r.id} onPress={() => setRoom(r.id)} />
          ))}
        </View>
      </View>

      {/* Mês (só para tarefas anuais) */}
      {annual && (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textMuted }]}>MÊS</Text>
          <View style={styles.monthGrid}>
            {MONTH_SHORT.map((name, index) => {
              const active = month === index;
              return (
                <Pressable
                  key={name}
                  onPress={() => setMonth(index)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.monthCell,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            A tarefa vence no fim do mês escolhido e se repete todo ano.
          </Text>
        </View>
      )}

      {/* Recorrência */}
      {!annual && (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textMuted }]}>REPETIR</Text>
          <View
            style={[styles.segmented, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            {RECURRENCE_OPTIONS.map((option) => {
              const active = recurrence === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setRecurrence(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.segment, active && { backgroundColor: colors.primary }]}
                >
                  <MaterialCommunityIcons
                    name={option.icon}
                    size={18}
                    color={active ? colors.onPrimary : colors.textMuted}
                  />
                  <Text style={[styles.segmentText, { color: active ? colors.onPrimary : colors.textMuted }]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {recurrence !== "none" && (
            <Text style={[styles.hint, { color: colors.textMuted }]}>
              Ao concluir, a próxima ocorrência é criada automaticamente.
            </Text>
          )}
        </View>
      )}

      {/* Data */}
      {!annual && (
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textMuted }]}>DATA</Text>
          <View style={styles.wrapRow}>
            {quickDates.map((option) => {
              const active = dueDate === option.value;
              return (
                <Pressable
                  key={option.label}
                  onPress={() => {
                    setDueDate(option.value);
                    setShowPicker(false);
                  }}
                  style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surface }]}
                >
                  <Text style={[styles.chipText, { color: active ? colors.onPrimary : colors.text }]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => setShowPicker((v) => !v)}
              style={[styles.chip, { backgroundColor: isCustomDate ? colors.primary : colors.surface }]}
            >
              <MaterialCommunityIcons
                name="calendar-edit"
                size={16}
                color={isCustomDate ? colors.onPrimary : colors.text}
              />
              <Text style={[styles.chipText, { color: isCustomDate ? colors.onPrimary : colors.text }]}>
                {isCustomDate && dueDate ? formatDueDate(dueDate) : "Escolher…"}
              </Text>
            </Pressable>
          </View>

          {showPicker && (
            <DateTimePicker
              mode="date"
              value={dueDate ? parseDateKey(dueDate) : new Date()}
              display={Platform.OS === "ios" ? "inline" : "default"}
              themeVariant={isDark ? "dark" : "light"}
              accentColor={colors.primary}
              onValueChange={(_event, date) => {
                setDueDate(toDateKey(date));
                setShowPicker(false);
              }}
              onDismiss={() => setShowPicker(false)}
            />
          )}
        </View>
      )}

      {/* Observações */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textMuted }]}>OBSERVAÇÕES (OPCIONAL)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Ex.: usar o produto do armário de cima"
          placeholderTextColor={colors.textMuted}
          style={[inputStyle, styles.notesInput]}
          multiline
          maxLength={500}
        />
      </View>

      {/* Botões */}
      <Pressable
        onPress={handleSubmit}
        disabled={!canSave}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.primary, opacity: !canSave ? 0.4 : pressed ? 0.85 : 1 },
        ]}
      >
        <MaterialCommunityIcons name="check" size={20} color={colors.onPrimary} />
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>{submitLabel}</Text>
      </Pressable>

      {onDelete && (
        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          style={({ pressed }) => [styles.button, styles.deleteButton, pressed && { opacity: 0.6 }]}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
          <Text style={[styles.buttonText, { color: colors.danger }]}>Excluir tarefa</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.xl,
  },
  field: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    fontSize: 16,
  },
  titleInput: {
    fontSize: 18,
    fontWeight: "600",
  },
  notesInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  wrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  segmented: {
    flexDirection: "row",
    padding: 3,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  segment: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: "600",
  },
  hint: {
    fontSize: 13,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  monthCell: {
    width: "22%",
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: Radius.md,
  },
  deleteButton: {
    marginTop: -Spacing.md,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
