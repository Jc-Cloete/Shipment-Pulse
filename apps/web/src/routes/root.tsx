import { copy, testIds } from "@starter/core";
import {
  BrandLockup,
  Button,
  Container,
  EnvironmentBadge,
  Icon,
  Screen,
  ThemeControl,
  type IconName,
} from "@starter/ui-web";
import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Suspense, lazy, type ReactNode } from "react";
import { webConfig } from "../config/env.js";
import { useTheme } from "../theme/ThemeProvider.js";
import styles from "./route-styles.module.css";

const PublicAuthNavigation = lazy(async () => {
  const module = await import("../auth/PublicAuthNavigation.js");
  return { default: module.PublicAuthNavigation };
});

export function RootLayout(): ReactNode {
  const theme = useTheme();
  const location = useLocation();
  const isAppRoute = location.pathname === "/app" || location.pathname.startsWith("/app/");
  const mainClassName = isAppRoute
    ? [styles["main"], styles["mainApp"]].filter(isCssClassName).join(" ")
    : styles["main"];

  return (
    <Screen mode={theme.resolvedMode}>
      {isAppRoute ? null : (
        <header className={styles["shellHeader"]}>
          <Container>
            <div className={styles["shellHeaderInner"]}>
              <Link className={styles["brand"]} to="/">
                <BrandLockup name={copy.appName} />
              </Link>
              <PublicNavigation />
              <div className={styles["toolbar"]}>
                <EnvironmentBadge appEnv={webConfig.appEnv} />
                <div data-testid={testIds.shell.themeControl}>
                  <ThemeControl mode={theme.mode} onModeChange={theme.setMode} />
                </div>
              </div>
            </div>
          </Container>
        </header>
      )}
      <main className={mainClassName}>
        <Outlet />
      </main>
    </Screen>
  );
}

function PublicNavigation(): ReactNode {
  if (webConfig.appEnv === "local" || webConfig.appEnv === "test") {
    return (
      <nav aria-label="Primary" className={styles["nav"]}>
        <ProtectedPublicLinks />
      </nav>
    );
  }

  return (
    <nav aria-label="Primary" className={styles["nav"]}>
      <Suspense fallback={<SignedOutPublicLink />}>
        <PublicAuthNavigation
          navLinkClassName={styles["navLink"] ?? ""}
          protectedLinks={<ProtectedPublicLinks />}
          signedOutLink={<SignedOutPublicLink />}
        />
      </Suspense>
    </nav>
  );
}

function SignedOutPublicLink(): ReactNode {
  return (
    <>
      <Link className={styles["navLink"]} to="/docs">
        <Icon aria-hidden="true" name="fileText" size={16} />
        <span>Docs</span>
      </Link>
      <Link className={styles["navLink"]} to="/sign-in">
        <Icon aria-hidden="true" name="user" size={16} />
        <span>Sign in</span>
      </Link>
    </>
  );
}

function ProtectedPublicLinks(): ReactNode {
  return (
    <>
      <Link className={styles["navLink"]} to="/docs">
        <Icon aria-hidden="true" name="fileText" size={16} />
        <span>Docs</span>
      </Link>
      <Link className={styles["navLink"]} to="/app/shipments">
        <Icon aria-hidden="true" name="package" size={16} />
        <span>Shipments</span>
      </Link>
      <Link className={styles["navLink"]} to="/app/profile">
        <Icon aria-hidden="true" name="user" size={16} />
        <span>Profile</span>
      </Link>
    </>
  );
}

function isCssClassName(value: string | undefined): value is string {
  return value !== undefined;
}

export function RouteActionLink({
  children,
  leadingIcon,
  to,
}: {
  readonly children: ReactNode;
  readonly leadingIcon?: IconName | undefined;
  readonly to: string;
}): ReactNode {
  return (
    <Link to={to}>
      <Button leadingIcon={leadingIcon}>{children}</Button>
    </Link>
  );
}
