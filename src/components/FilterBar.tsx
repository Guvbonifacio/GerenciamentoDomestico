// Filtros de status (pendentes/concluídas), cômodo e urgência.

import type { ReactNode } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { RoomChip } from "@/components/RoomChip";
import { ROOMS, type IconName } from "@/constants/rooms";
import { Radius, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/hooks/useAppTheme";
import type { TaskCounts } from "@/hooks/useTasks";
import type { StatusFilter, TaskFilters, UrgencyFilter } from "@/types/task";

interface FilterBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  counts: TaskCounts;
  /** "horizontal" no celular (topo da tela), "vertical" no tablet (coluna lateral). */
  layout?: "horizontal" | "vertical";
}

const URGENCY_OPTIONS: { value: UrgencyFilter; label: string; icon: IconName }[] = [
  { value: "all", label: "Qualquer data", icon: "calendar-blank-multiple" },
  { value: "overdue", label: "Atrasadas", icon: "alert-circle-outline" },
  { value: "today", label: "Hoje", icon: "calendar-today" },
  { value: "week", label: "Próximos 7 dias", icon: "calendar-week" },
  { value: "no_date", label: "Sem data", icon: "calendar-remove-outline" },
];

/** Linha de chips: rola para o lado no celular, quebra linha no tablet. */
function ChipRow({ vertical, children }: { vertical: boolean; children: ReactNode }) {
  if (vertical) {
    return <View style={styles.wrapRow}>{children}</View>;
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollRow}
    >
      {children}
    </ScrollView>
  );
}

/** Container (cartão) de um grupo de filtros, com título e ícone. */
function FilterSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: IconName;
  children: ReactNode;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name={icon} size={16} color={colors.textMuted} />
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export function FilterBar({ filters, onChange, counts, layout = "horizontal" }: FilterBarProps) {
  const { colors } = useAppTheme();
  const vertical = layout === "vertical";

  const statusOptions: { value: StatusFilter; label: string; count?: number }[] = [
    { value: "pending", label: "Pendentes", count: counts.pending },
    { value: "completed", label: "Concluídas", count: counts.completed },
    { value: "all", label: "Todas" },
  ];

  const urgencyCount: Partial<Record<UrgencyFilter, number>> = {
    overdue: counts.overdue,
    today: counts.today,
  };

  return (
    <View style={[styles.container, vertical && styles.containerVertical]}>
      {/* Status: controle segmentado */}
      <View
        style={[styles.segmented, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        {statusOptions.map((option) => {
          const active = filters.status === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange({ ...filters, status: option.value })}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.segment, active && { backgroundColor: colors.primary }]}
            >
              <Text
                numberOfLines={1}
                style={[styles.segmentText, { color: active ? colors.onPrimary : colors.textMuted }]}
              >
                {option.label}
                {option.count ? ` (${option.count})` : ""}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Data e cômodo no mesmo container */}
      <FilterSection title="FILTROS" icon="filter-variant">
        {vertical && <Text style={[styles.rowLabel, { color: colors.textMuted }]}>Data</Text>}
        <ChipRow vertical={vertical}>
          {URGENCY_OPTIONS.map((option) => {
            const active = filters.urgency === option.value;
            const count = urgencyCount[option.value];
            const isAlert = option.value === "overdue" && !!count;
            const tint = active ? colors.onPrimary : isAlert ? colors.danger : colors.text;
            return (
              <Pressable
                key={option.value}
                onPress={() => onChange({ ...filters, urgency: option.value })}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.chip,
                  { backgroundColor: active ? colors.primary : colors.surfaceAlt },
                ]}
              >
                <MaterialCommunityIcons name={option.icon} size={16} color={tint} />
                <Text style={[styles.chipText, { color: tint }]}>
                  {option.label}
                  {count ? ` · ${count}` : ""}
                </Text>
              </Pressable>
            );
          })}
        </ChipRow>

        {vertical && <Text style={[styles.rowLabel, { color: colors.textMuted }]}>Cômodo</Text>}
        <ChipRow vertical={vertical}>
          <Pressable
            onPress={() => onChange({ ...filters, room: "all" })}
            accessibilityRole="button"
            accessibilityState={{ selected: filters.room === "all" }}
            style={[
              styles.chip,
              { backgroundColor: filters.room === "all" ? colors.primary : colors.surfaceAlt },
            ]}
          >
            <MaterialCommunityIcons
              name="home-group"
              size={16}
              color={filters.room === "all" ? colors.onPrimary : colors.text}
            />
            <Text
              style={[
                styles.chipText,
                { color: filters.room === "all" ? colors.onPrimary : colors.text },
              ]}
            >
              Todos
            </Text>
          </Pressable>
          {ROOMS.map((room) => (
            <RoomChip
              key={room.id}
              room={room.id}
              count={counts.byRoom[room.id]}
              selected={filters.room === room.id}
              // Tocar de novo no cômodo selecionado volta para "Todos".
              onPress={() =>
                onChange({ ...filters, room: filters.room === room.id ? "all" : room.id })
              }
            />
          ))}
        </ChipRow>
      </FilterSection>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  containerVertical: {
    gap: Spacing.md,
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
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "600",
  },
  section: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  rowLabel: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: Spacing.xs,
  },
  scrollRow: {
    gap: Spacing.sm,
  },
  wrapRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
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
});
