import { Button, ErrorState, LoadingState, Stack, type IconName } from "@starter/ui-web";
import type { ReactNode } from "react";
import type { DemoRole } from "../../convex/api.js";
import styles from "./demo-access.module.css";

const demoRoleOptions = [
  { icon: "user", label: "Customer", roles: ["customer"] },
  { icon: "gauge", label: "Dispatcher", roles: ["admin"] },
  { icon: "truck", label: "Driver", roles: ["driver"] },
  { icon: "shieldCheck", label: "All demo roles", roles: ["customer", "admin", "driver"] },
] as const satisfies readonly {
  readonly icon: IconName;
  readonly label: string;
  readonly roles: readonly DemoRole[];
}[];

export type DemoAccessPanelProps = {
  readonly currentRoles: readonly DemoRole[] | undefined;
  readonly error?: string | undefined;
  readonly isSaving: boolean;
  readonly onSelectRoles: (roles: readonly DemoRole[]) => void;
};

export function DemoAccessPanel({
  currentRoles,
  error,
  isSaving,
  onSelectRoles,
}: DemoAccessPanelProps): ReactNode {
  if (currentRoles === undefined) {
    return <LoadingState title="Loading demo access" description="Checking your current roles." />;
  }

  return (
    <section className={styles["panel"]} aria-labelledby="demo-access-title">
      <Stack gap="lg">
        <div>
          <p className={styles["eyebrow"]}>Demo mode</p>
          <h1 id="demo-access-title">Choose your Shipment Pulse demo access</h1>
          <p className={styles["copy"]}>
            Select the role set for the signed-in Clerk account so the demo can move between
            customer, dispatcher, and driver workflows without fake production users.
          </p>
        </div>

        {error === undefined ? null : (
          <ErrorState title="Demo role update failed" description={error} />
        )}

        <div className={styles["roleGrid"]}>
          {demoRoleOptions.map((option) => (
            <Button
              key={option.label}
              leadingIcon={option.icon}
              loading={isSaving}
              onClick={() => {
                onSelectRoles(option.roles);
              }}
              variant={
                option.roles.every((role) => currentRoles.includes(role)) ? "secondary" : "primary"
              }
            >
              {option.label}
            </Button>
          ))}
        </div>

        <p className={styles["currentRoles"]}>
          Current demo roles: {currentRoles.length === 0 ? "none" : currentRoles.join(", ")}
        </p>
      </Stack>
    </section>
  );
}
