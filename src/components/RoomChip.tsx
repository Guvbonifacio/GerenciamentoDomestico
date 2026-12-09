// Etiqueta de cômodo com ícone e cor.

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { getRoom } from "@/constants/rooms";
import { Radius, Spacing } from "@/constants/theme";
import type { RoomId } from "@/types/task";

interface RoomChipProps {
  room: RoomId;
  /** Quando selecionado, o chip fica preenchido com a cor do cômodo. */
  selected?: boolean;
  /** Número exibido ao lado do nome (ex.: tarefas pendentes). */
  count?: number;
  /** "sm" para etiquetas dentro do cartão, "md" para filtros. */
  size?: "sm" | "md";
  /** Se informado, o chip vira um botão. */
  onPress?: () => void;
}

export function RoomChip({ room, selected = false, count, size = "md", onPress }: RoomChipProps) {
  const { label, icon, color } = getRoom(room);
  const small = size === "sm";

  // "22" no fim da cor = cerca de 13% de opacidade (fundo suave).
  const backgroundColor = selected ? color : `${color}22`;
  const foreground = selected ? "#FFFFFF" : color;

  const content = (
    <View
      style={[
        styles.chip,
        small ? styles.chipSmall : styles.chipMedium,
        { backgroundColor },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={small ? 12 : 16} color={foreground} />
      <Text style={[styles.label, small && styles.labelSmall, { color: foreground }]}>
        {label}
        {count !== undefined && count > 0 ? ` · ${count}` : ""}
      </Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: Radius.pill,
    gap: Spacing.xs,
  },
  chipSmall: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  chipMedium: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
  },
  labelSmall: {
    fontSize: 11,
  },
  pressed: {
    opacity: 0.7,
  },
});
