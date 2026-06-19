import { testIds } from "@starter/core";
import { EnvironmentBadge, Stack, useMobileTheme } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { MobileBuildInfo, MobilePublicConfig } from "../../config/mobile-env";
import type { InternalUser } from "../../convex/api";

export type AccountSummary = {
  readonly displayName?: string | undefined;
  readonly email?: string | undefined;
  readonly provider: "clerk" | "test";
};

export type ProfileDiagnosticsProps = {
  readonly account: AccountSummary;
  readonly buildInfo: MobileBuildInfo;
  readonly config: Pick<MobilePublicConfig, "appEnv" | "telemetryCollectorUrl">;
  readonly internalUser: InternalUser | null | undefined;
};

export function ProfileDiagnostics({
  account,
  buildInfo,
  config,
  internalUser,
}: ProfileDiagnosticsProps): ReactNode {
  const theme = useMobileTheme();

  return (
    <View testID={testIds.profile.diagnosticsPanel}>
      <Stack gap="lg">
        <Section title="Account">
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Provider: {account.provider}
          </Text>
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Email: {account.email ?? "Unavailable"}
          </Text>
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Name: {account.displayName ?? "Unavailable"}
          </Text>
        </Section>

        <Section title="Internal user">
          {internalUser === undefined ? (
            <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
              Loading internal user state.
            </Text>
          ) : internalUser === null ? (
            <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
              No internal user row is available.
            </Text>
          ) : (
            <>
              <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
                User ID: {internalUser._id}
              </Text>
              <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
                External ID: {internalUser.externalAuthId}
              </Text>
              <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
                Last seen: {internalUser.lastSeenAt ?? "Unavailable"}
              </Text>
            </>
          )}
        </Section>

        <Section title="Environment">
          <EnvironmentBadge appEnv={config.appEnv} />
          {config.appEnv === "production" ? (
            <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>production</Text>
          ) : null}
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Version: {buildInfo.version}
          </Text>
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Commit: {buildInfo.commit}
          </Text>
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Built at: {buildInfo.builtAt}
          </Text>
          <Text style={[styles.rowText, { color: theme.color.textSecondary }]}>
            Trace viewer: {config.telemetryCollectorUrl ?? "disabled"}
          </Text>
        </Section>
      </Stack>
    </View>
  );
}

function Section({
  children,
  title,
}: {
  readonly children: ReactNode;
  readonly title: string;
}): ReactNode {
  const theme = useMobileTheme();

  return (
    <View
      style={[
        styles.section,
        { backgroundColor: theme.color.surfacePanel, borderColor: theme.color.borderSubtle },
      ]}
    >
      <Text style={[styles.sectionTitle, { color: theme.color.text }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  rowText: {
    fontSize: 14,
    fontWeight: "600",
  },
  section: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
  },
});
