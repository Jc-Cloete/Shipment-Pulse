import { Container } from "@starter/ui-web";
import { Link, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { AppConvexProvider } from "../../app/AppConvexProvider.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "../../auth/LocalUserSwitcher.js";
import { ProtectedShell } from "../../auth/ProtectedShell.js";
import { WebAuthProvider } from "../../auth/WebAuthProvider.js";
import { webConfig } from "../../config/env.js";
import styles from "../route-styles.module.css";

export function AppLayoutRoute(): ReactNode {
  const showLocalTools = shouldShowLocalUserSwitcher(webConfig.appEnv);
  const showDemoAccess = webConfig.featureFlags.demoMode;

  return (
    <WebAuthProvider>
      <AppConvexProvider>
        <ProtectedShell>
          <Container>
            <div className={styles["pageHeader"]}>
              <h1>Workspace</h1>
              <nav aria-label="Workspace" className={styles["nav"]}>
                <Link className={styles["navLink"]} to="/app/shipments">
                  Shipments
                </Link>
                <Link className={styles["navLink"]} to="/app/admin/operations">
                  Operations
                </Link>
                <Link className={styles["navLink"]} to="/app/profile">
                  Profile
                </Link>
                {showDemoAccess ? (
                  <Link className={styles["navLink"]} to="/app/demo-access">
                    Demo access
                  </Link>
                ) : null}
                {showLocalTools ? (
                  <>
                    <Link className={styles["navLink"]} to="/app/telemetry">
                      Telemetry
                    </Link>
                    <Link className={styles["navLink"]} to="/app/dev/components">
                      Components
                    </Link>
                  </>
                ) : null}
              </nav>
            </div>
            {showLocalTools ? (
              <div className={styles["localAuthPanel"]}>
                <LocalUserSwitcher />
              </div>
            ) : null}
            <Outlet />
          </Container>
        </ProtectedShell>
      </AppConvexProvider>
    </WebAuthProvider>
  );
}
