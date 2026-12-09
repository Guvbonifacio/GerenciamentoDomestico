// Paletas de cores do modo claro e do modo escuro.

export interface ThemeColors {
  /** Fundo da tela. */
  background: string;
  /** Fundo de cartões e campos. */
  surface: string;
  /** Fundo de chips e botões secundários. */
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  /** Cor principal do app (botões, destaques). */
  primary: string;
  /** Texto sobre a cor principal. */
  onPrimary: string;
  success: string;
  warning: string;
  danger: string;
}

export const LightColors: ThemeColors = {
  background: "#EEF3FB", // azul bem claro
  surface: "#FFFFFF",
  surfaceAlt: "#E3E9F2",
  text: "#111827",
  textMuted: "#6B7280",
  border: "#E2E6EE",
  primary: "#2563EB",
  onPrimary: "#FFFFFF",
  success: "#16A34A",
  warning: "#D97706",
  danger: "#DC2626",
};

export const DarkColors: ThemeColors = {
  background: "#0D111C", // azul-marinho bem escuro
  surface: "#1A1D24",
  surfaceAlt: "#252A33",
  text: "#F3F4F6",
  textMuted: "#9CA3AF",
  border: "#2C313B",
  primary: "#60A5FA",
  onPrimary: "#0B1220",
  success: "#4ADE80",
  warning: "#FBBF24",
  danger: "#F87171",
};

/** Espaçamentos padrão, para manter tudo alinhado. */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Arredondamento dos cantos. */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;
