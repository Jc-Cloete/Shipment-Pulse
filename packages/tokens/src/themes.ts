export const themeModes = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof themeModes)[number];

export type SemanticTheme = {
  readonly color: {
    readonly surfaceCanvas: string;
    readonly surfaceShell: string;
    readonly surfacePanel: string;
    readonly surfacePanelRaised: string;
    readonly surfacePanelGlass: string;
    readonly surface: string;
    readonly surfaceRaised: string;
    readonly text: string;
    readonly textSecondary: string;
    readonly textMuted: string;
    readonly textDisabled: string;
    readonly border: string;
    readonly borderSubtle: string;
    readonly borderStrong: string;
    readonly primary: string;
    readonly primaryStrong: string;
    readonly primarySoft: string;
    readonly primaryText: string;
    readonly info: string;
    readonly infoText: string;
    readonly success: string;
    readonly successText: string;
    readonly warning: string;
    readonly warningText: string;
    readonly danger: string;
    readonly dangerText: string;
    readonly neutral: string;
    readonly neutralText: string;
    readonly mapRouteActive: string;
    readonly mapRouteException: string;
    readonly mapRoutePending: string;
    readonly chartBlue: string;
    readonly chartGreen: string;
    readonly chartRed: string;
    readonly chartAmber: string;
    readonly chartGray: string;
    readonly focus: string;
  };
  readonly font: {
    readonly family: {
      readonly primary: string;
      readonly mono: string;
    };
    readonly size: {
      readonly eyebrow: number;
      readonly body: number;
      readonly bodyLarge: number;
      readonly sectionTitle: number;
      readonly pageTitleDesktop: number;
      readonly pageTitleMobile: number;
      readonly metricDesktop: number;
      readonly metricMobile: number;
    };
    readonly weight: {
      readonly regular: number;
      readonly medium: number;
      readonly semibold: number;
      readonly bold: number;
    };
  };
  readonly space: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
    readonly xxl: number;
  };
  readonly radius: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly full: number;
  };
  readonly size: {
    readonly topbarDesktop: number;
    readonly sidebarDesktopExpanded: number;
    readonly sidebarDesktopCollapsed: number;
    readonly controlMinDesktop: number;
    readonly controlMinMobile: number;
    readonly iconButtonDesktop: number;
    readonly iconButtonMobile: number;
    readonly bottomNavMobile: number;
  };
  readonly shadow: {
    readonly panel: string;
    readonly glowPrimary: string;
    readonly glowDanger: string;
  };
  readonly opacity: {
    readonly disabled: number;
  };
  readonly motion: {
    readonly duration: {
      readonly instant: number;
      readonly fast: number;
      readonly base: number;
      readonly slow: number;
    };
    readonly easing: {
      readonly standard: string;
      readonly emphasized: string;
    };
  };
};

export const lightTheme: SemanticTheme = {
  color: {
    surfaceCanvas: "#f8fafc",
    surfaceShell: "#ffffff",
    surfacePanel: "#ffffff",
    surfacePanelRaised: "#f1f5f9",
    surfacePanelGlass: "rgba(255, 255, 255, 0.84)",
    surface: "#ffffff",
    surfaceRaised: "#f7f7f8",
    text: "#111827",
    textSecondary: "#334155",
    textMuted: "#4b5563",
    textDisabled: "#94a3b8",
    border: "#d1d5db",
    borderSubtle: "#dbe3ef",
    borderStrong: "#94a3b8",
    primary: "#003b7a",
    primaryStrong: "#002f66",
    primarySoft: "rgba(0, 59, 122, 0.12)",
    primaryText: "#ffffff",
    info: "#0369a1",
    infoText: "#ffffff",
    success: "#166534",
    successText: "#ffffff",
    warning: "#92400e",
    warningText: "#ffffff",
    danger: "#b91c1c",
    dangerText: "#ffffff",
    neutral: "#64748b",
    neutralText: "#ffffff",
    mapRouteActive: "#0ea5e9",
    mapRouteException: "#dc2626",
    mapRoutePending: "#94a3b8",
    chartBlue: "#0b7cff",
    chartGreen: "#16a34a",
    chartRed: "#dc2626",
    chartAmber: "#d97706",
    chartGray: "#94a3b8",
    focus: "#2563eb",
  },
  font: {
    family: {
      primary:
        "IBM Plex Sans, Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      mono: "IBM Plex Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
    size: {
      eyebrow: 12,
      body: 14,
      bodyLarge: 16,
      sectionTitle: 18,
      pageTitleDesktop: 28,
      pageTitleMobile: 22,
      metricDesktop: 32,
      metricMobile: 26,
    },
    weight: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { xs: 4, sm: 6, md: 8, lg: 12, full: 999 },
  size: {
    topbarDesktop: 56,
    sidebarDesktopExpanded: 112,
    sidebarDesktopCollapsed: 64,
    controlMinDesktop: 36,
    controlMinMobile: 44,
    iconButtonDesktop: 36,
    iconButtonMobile: 44,
    bottomNavMobile: 108,
  },
  shadow: {
    panel: "0 12px 32px rgba(15, 23, 42, 0.12)",
    glowPrimary: "0 0 0 1px rgba(11, 124, 255, 0.24), 0 0 24px rgba(11, 124, 255, 0.14)",
    glowDanger: "0 0 24px rgba(220, 38, 38, 0.14)",
  },
  opacity: { disabled: 0.56 },
  motion: {
    duration: { instant: 100, fast: 160, base: 240, slow: 420 },
    easing: {
      standard: "cubic-bezier(0.2, 0, 0, 1)",
      emphasized: "cubic-bezier(0.16, 1, 0.3, 1)",
    },
  },
};

export const darkTheme: SemanticTheme = {
  color: {
    surfaceCanvas: "#02070d",
    surfaceShell: "#050b13",
    surfacePanel: "#08131f",
    surfacePanelRaised: "#0d1b2a",
    surfacePanelGlass: "rgba(8, 19, 31, 0.84)",
    surface: "#02070d",
    surfaceRaised: "#08131f",
    text: "#f8fafc",
    textSecondary: "#cbd5e1",
    textMuted: "#94a3b8",
    textDisabled: "#64748b",
    border: "#1c2b3a",
    borderSubtle: "#1c2b3a",
    borderStrong: "#2c4258",
    primary: "#0b7cff",
    primaryStrong: "#0067dc",
    primarySoft: "rgba(11, 124, 255, 0.16)",
    primaryText: "#02070d",
    info: "#38bdf8",
    infoText: "#082f49",
    success: "#22c55e",
    successText: "#052e16",
    warning: "#f59e0b",
    warningText: "#451a03",
    danger: "#ef4444",
    dangerText: "#02070d",
    neutral: "#64748b",
    neutralText: "#f8fafc",
    mapRouteActive: "#0ea5e9",
    mapRouteException: "#ef4444",
    mapRoutePending: "#94a3b8",
    chartBlue: "#0b7cff",
    chartGreen: "#22c55e",
    chartRed: "#ef4444",
    chartAmber: "#f59e0b",
    chartGray: "#94a3b8",
    focus: "#60a5fa",
  },
  font: lightTheme.font,
  space: lightTheme.space,
  radius: lightTheme.radius,
  size: lightTheme.size,
  shadow: {
    panel: "0 12px 32px rgba(0, 0, 0, 0.28)",
    glowPrimary: "0 0 0 1px rgba(11, 124, 255, 0.35), 0 0 24px rgba(11, 124, 255, 0.18)",
    glowDanger: "0 0 24px rgba(239, 68, 68, 0.18)",
  },
  opacity: lightTheme.opacity,
  motion: lightTheme.motion,
};
