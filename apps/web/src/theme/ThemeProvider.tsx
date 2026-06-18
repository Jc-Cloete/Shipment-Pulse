import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { ThemeMode } from "@starter/tokens";
import { webStorage } from "../storage/web-storage.js";

export type ThemeContextValue = {
  readonly mode: ThemeMode;
  readonly resolvedMode: "light" | "dark";
  readonly setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { readonly children: ReactNode }): ReactNode {
  const [mode, setStoredMode] = useState<ThemeMode>(() => {
    if (typeof window === "undefined") {
      return "system";
    }

    return webStorage.read("themePreference") ?? "system";
  });

  const value = useMemo<ThemeContextValue>(() => {
    return {
      mode,
      resolvedMode: resolveThemeMode(mode),
      setMode: (nextMode) => {
        setStoredMode(nextMode);
        webStorage.write("themePreference", nextMode);
      },
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);

  if (value === null) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return value;
}

export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}

function resolveThemeMode(mode: ThemeMode): "light" | "dark" {
  if (mode === "light" || mode === "dark") {
    return mode;
  }

  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
