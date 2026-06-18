import { testIds } from "@starter/core";
import { EnvironmentBadge, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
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
  return (
    <View testID={testIds.profile.diagnosticsPanel}>
      <Stack gap="lg">
        <Section title="Account">
          <Text>Provider: {account.provider}</Text>
          <Text>Email: {account.email ?? "Unavailable"}</Text>
          <Text>Name: {account.displayName ?? "Unavailable"}</Text>
        </Section>

        <Section title="Internal user">
          {internalUser === undefined ? (
            <Text>Loading internal user state.</Text>
          ) : internalUser === null ? (
            <Text>No internal user row is available.</Text>
          ) : (
            <>
              <Text>User ID: {internalUser._id}</Text>
              <Text>External ID: {internalUser.externalAuthId}</Text>
              <Text>Last seen: {internalUser.lastSeenAt ?? "Unavailable"}</Text>
            </>
          )}
        </Section>

        <Section title="Environment">
          <EnvironmentBadge appEnv={config.appEnv} />
          {config.appEnv === "production" ? <Text>production</Text> : null}
          <Text>Version: {buildInfo.version}</Text>
          <Text>Commit: {buildInfo.commit}</Text>
          <Text>Built at: {buildInfo.builtAt}</Text>
          <Text>Trace viewer: {config.telemetryCollectorUrl ?? "disabled"}</Text>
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
  return (
    <View>
      <Text>{title}</Text>
      {children}
    </View>
  );
}
