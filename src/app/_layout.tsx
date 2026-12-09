// Layout raiz: abre o banco de dados, aplica o tema claro/escuro e define a navegação.

import { Suspense } from "react";
import { ActivityIndicator, View } from "react-native";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";

import { DATABASE_NAME, migrateDbIfNeeded } from "@/db/database";
import { useAppTheme } from "@/hooks/useAppTheme";

/** Tela de carregamento enquanto o banco é aberto (dura uma fração de segundo). */
function Loading() {
  const { colors } = useAppTheme();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();

  // Passa as nossas cores para a navegação (cabeçalho, fundo das telas).
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <Suspense fallback={<Loading />}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded} useSuspense>
          <Stack
            screenOptions={{
              headerShadowVisible: false,
              headerTitleStyle: { fontWeight: "700" },
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="index" options={{ title: "Tarefas da Casa", headerLargeTitle: true }} />
            <Stack.Screen
              name="task/new"
              options={{ title: "Nova tarefa", presentation: "modal" }}
            />
            <Stack.Screen name="task/[id]" options={{ title: "Editar tarefa" }} />
          </Stack>
        </SQLiteProvider>
      </Suspense>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
