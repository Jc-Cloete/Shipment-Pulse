export const themeModes = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof themeModes)[number];

export type SemanticTheme = {
  readonly color: {
    readonly surface: string;
    readonly surfaceRaised: string;
    readonly text: string;
    readonly textMuted: string;
    readonly border: string;
    readonly primary: string;
    readonly primaryText: string;
    readonly danger: string;
    readonly dangerText: string;
    readonly focus: string;
  };
  readonly space: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
  };
  readonly radius: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
  };
};

export const lightTheme: SemanticTheme = {
  color: {
    surface: "#ffffff",
    surfaceRaised: "#f7f7f8",
    text: "#111827",
    textMuted: "#4b5563",
    border: "#d1d5db",
    primary: "#0f766e",
    primaryText: "#ffffff",
    danger: "#b91c1c",
    dangerText: "#ffffff",
    focus: "#2563eb",
  },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  radius: { sm: 4, md: 8, lg: 12 },
};

export const darkTheme: SemanticTheme = {
  color: {
    surface: "#111827",
    surfaceRaised: "#1f2937",
    text: "#f9fafb",
    textMuted: "#d1d5db",
    border: "#374151",
    primary: "#2dd4bf",
    primaryText: "#042f2e",
    danger: "#f87171",
    dangerText: "#450a0a",
    focus: "#60a5fa",
  },
  space: lightTheme.space,
  radius: lightTheme.radius,
};
