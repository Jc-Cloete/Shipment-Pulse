import { copy, testIds } from "@starter/core";
import { Button, Container, EnvironmentBadge, Screen, ThemeControl } from "@starter/ui-web";
import { Link, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { webConfig } from "../config/env.js";
import { useTheme } from "../theme/ThemeProvider.js";
import styles from "./route-styles.module.css";

export function RootLayout(): ReactNode {
  const theme = useTheme();

  return (
    <Screen mode={theme.resolvedMode}>
      <header className={styles["shellHeader"]}>
        <Container>
          <div className={styles["shellHeaderInner"]}>
            <Link className={styles["brand"]} to="/">
              {copy.appName}
            </Link>
            <nav aria-label="Primary" className={styles["nav"]}>
              <Link className={styles["navLink"]} to="/app/shipments">
                Shipments
              </Link>
              <Link className={styles["navLink"]} to="/app/profile">
                Profile
              </Link>
              <Link className={styles["navLink"]} to="/sign-in">
                Sign in
              </Link>
            </nav>
            <div className={styles["toolbar"]}>
              <EnvironmentBadge appEnv={webConfig.appEnv} />
              <div data-testid={testIds.shell.themeControl}>
                <ThemeControl mode={theme.mode} onModeChange={theme.setMode} />
              </div>
            </div>
          </div>
        </Container>
      </header>
      <main className={styles["main"]}>
        <Outlet />
      </main>
    </Screen>
  );
}

export function RouteActionLink({
  children,
  to,
}: {
  readonly children: ReactNode;
  readonly to: string;
}): ReactNode {
  return (
    <Link to={to}>
      <Button>{children}</Button>
    </Link>
  );
}
