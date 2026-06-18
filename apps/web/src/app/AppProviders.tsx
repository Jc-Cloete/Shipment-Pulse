import { Suspense, lazy, type ReactNode } from "react";
import { LocalAuthProvider } from "../auth/local-auth.js";
import { webConfig } from "../config/env.js";
import { AppRouter } from "../router.js";
import { ThemeProvider } from "../theme/ThemeProvider.js";
import { WebTelemetryProvider } from "../telemetry/web-telemetry.js";

const LazyWebAuthProvider = lazy(async () => {
  const module = await import("../auth/WebAuthProvider.js");
  return { default: module.WebAuthProvider };
});

export function AppProviders(): ReactNode {
  const app =
    webConfig.appEnv === "local" || webConfig.appEnv === "test" ? (
      <LocalAuthProvider>
        <AppRouter />
      </LocalAuthProvider>
    ) : (
      <Suspense fallback={null}>
        <LazyWebAuthProvider>
          <AppRouter />
        </LazyWebAuthProvider>
      </Suspense>
    );

  return (
    <ThemeProvider>
      <WebTelemetryProvider>{app}</WebTelemetryProvider>
    </ThemeProvider>
  );
}
