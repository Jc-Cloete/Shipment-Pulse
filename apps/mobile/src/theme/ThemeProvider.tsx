import { type ThemeMode } from "@starter/tokens";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { setPreference } from "../storage/preferences-storage";

export type ResolvedThemeMode = "light" | "dark";

export type MobileThemeContextValue = {
  readonly mode: ThemeMode;
  readonly resolvedMode: ResolvedThemeMode;
  readonly setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<MobileThemeContextValue | null>(null);

export function ThemeProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const systemMode = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");
  const resolvedMode: ResolvedThemeMode =
    mode === "system" ? (systemMode === "dark" ? "dark" : "light") : mode;
  const value = useMemo<MobileThemeContextValue>(() => {
    return {
      mode,
      resolvedMode,
      setMode: (nextMode) => {
        setModeState(nextMode);
        setPreference("theme-mode", nextMode);
      },
    };
  }, [mode, resolvedMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): MobileThemeContextValue {
  const value = useContext(ThemeContext);

  if (value === null) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return value;
}
