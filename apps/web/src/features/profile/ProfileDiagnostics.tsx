import { testIds } from "@starter/core";
import { EnvironmentBadge, Icon, type IconName } from "@starter/ui-web";
import type { ReactNode } from "react";
import type { WebBuildInfo } from "../../config/build-info.js";
import type { WebPublicConfig } from "../../config/env.js";
import type { InternalUser } from "../../convex/api.js";
import styles from "./profile-diagnostics.module.css";

export type AccountSummary = {
  readonly displayName?: string;
  readonly email?: string;
  readonly provider: "clerk" | "test";
};

export type ProfileDiagnosticsProps = {
  readonly account: AccountSummary;
  readonly buildInfo: WebBuildInfo;
  readonly config: Pick<WebPublicConfig, "appEnv" | "telemetryCollectorUrl">;
  readonly internalUser: InternalUser | null | undefined;
};

export function ProfileDiagnostics({
  account,
  buildInfo,
  config,
  internalUser,
}: ProfileDiagnosticsProps): ReactNode {
  return (
    <section className={styles["diagnostics"]} data-testid={testIds.profile.diagnosticsPanel}>
      <div className={styles["panel"]}>
        <PanelHeading icon="user" title="Account" />
        <dl className={styles["definitionList"]}>
          <dt>Provider</dt>
          <dd>{account.provider}</dd>
          <dt>Email</dt>
          <dd>{account.email ?? "Unavailable"}</dd>
          <dt>Name</dt>
          <dd>{account.displayName ?? "Unavailable"}</dd>
        </dl>
      </div>

      <div className={styles["panel"]}>
        <PanelHeading icon="shieldCheck" title="Internal user" />
        {internalUser === undefined ? (
          <p className={styles["muted"]}>Loading internal user state.</p>
        ) : internalUser === null ? (
          <p className={styles["muted"]}>No internal user row is available.</p>
        ) : (
          <dl className={styles["definitionList"]}>
            <dt>User ID</dt>
            <dd>{internalUser._id}</dd>
            <dt>External ID</dt>
            <dd>{internalUser.externalAuthId}</dd>
            <dt>Last seen</dt>
            <dd>{internalUser.lastSeenAt ?? "Unavailable"}</dd>
          </dl>
        )}
      </div>

      <div className={styles["panel"]}>
        <PanelHeading icon="settings" title="Environment" />
        <dl className={styles["definitionList"]}>
          <dt>Mode</dt>
          <dd>
            <EnvironmentBadge appEnv={config.appEnv} />
            {config.appEnv === "production" ? "production" : null}
          </dd>
          <dt>Version</dt>
          <dd>{buildInfo.version}</dd>
          <dt>Commit</dt>
          <dd>{buildInfo.commit}</dd>
          <dt>Built at</dt>
          <dd>{buildInfo.builtAt}</dd>
          <dt>Trace viewer</dt>
          <dd>{config.telemetryCollectorUrl ?? "disabled"}</dd>
        </dl>
      </div>
    </section>
  );
}

function PanelHeading({
  icon,
  title,
}: {
  readonly icon: IconName;
  readonly title: string;
}): ReactNode {
  return (
    <h2 className={styles["panelHeading"]}>
      <Icon aria-hidden="true" name={icon} size={18} />
      <span>{title}</span>
    </h2>
  );
}
