// Container de um cômodo: cabeçalho com ícone/nome/quantidade + as tarefas daquele cômodo.

import type { ReactNode } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { getRoom } from "@/constants/rooms";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { RoomId } from "@/types/task";

interface RoomSectionProps {
  room: RoomId;
  /** Quantidade de tarefas no grupo (mostrada no cabeçalho). */
  count: number;
  /** 1 coluna no celular, 2 em tablets largos. */
  columns: 1 | 2;
  /** Os cartões de tarefa (um por item). */
  children: ReactNode[];
}

export function RoomSection({ room, count, columns, children }: RoomSectionProps) {
  const { colors } = useAppTheme();
  const { label, icon, color } = getRoom(room);

  return (
    <View
      style={[
        styles.container,
        // Fundo e borda com a cor do cômodo bem suave ("12" e "40" = transparência).
        { backgroundColor: `${color}12`, borderColor: `${color}40` },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: color }]}>
          <MaterialCommunityIcons name={icon} size={18} color="#FFFFFF" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{label}</Text>
        <View style={[styles.badge, { backgroundColor: `${color}22` }]}>
          <Text style={[styles.badgeText, { color }]}>{count}</Text>
        </View>
      </View>

      <View style={[styles.items, columns === 2 && styles.itemsGrid]}>
        {children.map((child, index) => (
          <View key={index} style={columns === 2 ? styles.gridCell : undefined}>
            {child}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  badge: {
    minWidth: 28,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    alignItems: "center",
  },
  badgeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  items: {
    gap: Spacing.sm,
  },
  itemsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  gridCell: {
    // Duas colunas: cada cartão ocupa quase metade (descontando o espaço entre eles).
    width: "48%",
    flexGrow: 1,
  },
});
