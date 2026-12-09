// Retorna as cores do tema atual (claro ou escuro).

import { useColorScheme } from "react-native";

import { DarkColors, LightColors, type ThemeColors } from "@/constants/theme";

export interface AppTheme {
  colors: ThemeColors;
  isDark: boolean;
}

/** Segue automaticamente o tema do sistema (claro/escuro). */
export function useAppTheme(): AppTheme {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return { colors: isDark ? DarkColors : LightColors, isDark };
}
