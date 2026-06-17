import type { ReactNode } from "react";
import { LocalAuthProvider } from "../auth/local-auth.js";
import { webConfig } from "../config/env.js";
import { AppRouter } from "../router.js";
import { ThemeProvider } from "../theme/ThemeProvider.js";
import { WebTelemetryProvider } from "../telemetry/web-telemetry.js";

export function AppProviders(): ReactNode {
  const app = <AppRouter />;

  return (
    <ThemeProvider>
      <WebTelemetryProvider>
        {webConfig.appEnv === "local" || webConfig.appEnv === "test" ? (
          <LocalAuthProvider>{app}</LocalAuthProvider>
        ) : (
          app
        )}
      </WebTelemetryProvider>
    </ThemeProvider>
  );
}
