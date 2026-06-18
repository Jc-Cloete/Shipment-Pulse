import { useUser } from "@clerk/clerk-react";
import { Button, ErrorState, LoadingState, ThemeControl } from "@starter/ui-web";
import { Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState, type ReactNode } from "react";
import { AppConvexProvider } from "../../app/AppConvexProvider.js";
import { LocalUserSwitcher, shouldShowLocalUserSwitcher } from "../../auth/LocalUserSwitcher.js";
import { useLocalAuth } from "../../auth/local-auth.js";
import { ProtectedShell } from "../../auth/ProtectedShell.js";
import { WebAuthProvider } from "../../auth/WebAuthProvider.js";
import { webConfig } from "../../config/env.js";
import { type AdminOperationsResult, type ShipmentPage, webApi } from "../../convex/api.js";
import { demoOnboardingStatus } from "../../features/demo-access/demo-onboarding.js";
import { useTheme } from "../../theme/ThemeProvider.js";
import { AppShell, type AppSearchResult } from "./AppShell.js";

export function AppLayoutRoute(): ReactNode {
  return (
    <WebAuthProvider>
      <AppConvexProvider>
        <ProtectedShell>
          <AppShellContent />
        </ProtectedShell>
      </AppConvexProvider>
    </WebAuthProvider>
  );
}

function AppShellContent(): ReactNode {
  const showLocalTools = shouldShowLocalUserSwitcher(webConfig.appEnv);

  if (showLocalTools) {
    return <LocalAppShellContent />;
  }

  return <ClerkAppShellContent />;
}

function LocalAppShellContent(): ReactNode {
  const { selectedUser } = useLocalAuth();

  return (
    <AppShellFrame
      currentUserLabel={selectedUser.displayName}
      currentUserMeta={localRoleLabel(selectedUser.externalAuthId)}
      localTools={<LocalUserSwitcher />}
      showLocalTools
    />
  );
}

function ClerkAppShellContent(): ReactNode {
  const { isLoaded, user } = useUser();
  const currentUserLabel = clerkUserLabel(user, isLoaded);

  return <AppShellFrame currentUserLabel={currentUserLabel} showLocalTools={false} />;
}

function AppShellFrame({
  currentUserLabel,
  currentUserMeta,
  localTools,
  showLocalTools,
}: {
  readonly currentUserLabel: string;
  readonly currentUserMeta?: string | undefined;
  readonly localTools?: ReactNode | undefined;
  readonly showLocalTools: boolean;
}): ReactNode {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const showDemoAccess = webConfig.featureFlags.demoMode;
  const demoAccess = useQuery(webApi.users.currentDemoAccess, {});
  const assignDemoRoles = useMutation(webApi.users.assignDemoRoles);
  const [demoOnboardingAttempt, setDemoOnboardingAttempt] = useState(0);
  const [demoOnboardingError, setDemoOnboardingError] = useState<string | undefined>();
  const roles = demoAccess?.roles ?? [];
  const onboardingStatus = demoOnboardingStatus({
    currentRoles: demoAccess?.roles,
    showDemoAccess,
    showLocalTools,
  });
  const canSearchCustomerShipments = roles.includes("customer");
  const canSearchAdminOperations = roles.includes("admin");
  const customerPage = useQuery(
    webApi.shipments.customerList,
    canSearchCustomerShipments ? { numItems: 20 } : "skip",
  );
  const adminOperations = useQuery(
    webApi.shipments.adminOperations,
    canSearchAdminOperations ? {} : "skip",
  );
  const searchDataLoading =
    demoAccess === undefined ||
    (canSearchCustomerShipments && customerPage === undefined) ||
    (canSearchAdminOperations && adminOperations === undefined);
  const searchResults = appSearchResults({
    adminOperations,
    customerPage,
    showDemoAccess,
    showLocalTools,
  });

  useEffect(() => {
    if (onboardingStatus !== "grant") {
      return;
    }

    let isCurrent = true;
    setDemoOnboardingError(undefined);
    void assignDemoRoles({ roles: ["customer", "admin", "driver"] }).catch(
      (caughtError: unknown) => {
        if (!isCurrent) {
          return;
        }

        setDemoOnboardingError(
          caughtError instanceof Error ? caughtError.message : "Unknown demo onboarding error",
        );
      },
    );

    return () => {
      isCurrent = false;
    };
  }, [assignDemoRoles, demoOnboardingAttempt, onboardingStatus]);

  const content =
    demoOnboardingError !== undefined ? (
      <ErrorState
        title="Demo access setup failed"
        description={demoOnboardingError}
        action={
          <Button
            onClick={() => {
              setDemoOnboardingError(undefined);
              setDemoOnboardingAttempt((currentAttempt) => currentAttempt + 1);
            }}
            variant="secondary"
          >
            Retry
          </Button>
        }
      />
    ) : onboardingStatus === "ready" ? (
      <Outlet />
    ) : (
      <LoadingState
        title="Preparing demo workspace"
        description="Granting customer, dispatcher, and driver access to this signed-in demo account."
      />
    );

  return (
    <AppShell
      appEnv={webConfig.appEnv}
      currentPath={location.pathname}
      currentUserInitials={initialsForName(currentUserLabel)}
      currentUserLabel={currentUserLabel}
      currentUserMeta={currentUserMeta ?? roleLabel(roles)}
      localTools={localTools}
      onNavigate={(to) => {
        void navigate({ to });
      }}
      searchDataLoading={searchDataLoading}
      searchResults={searchResults}
      showDemoAccess={showDemoAccess}
      showLocalTools={showLocalTools}
      themeControl={<ThemeControl mode={theme.mode} onModeChange={theme.setMode} />}
    >
      {content}
    </AppShell>
  );
}

function clerkUserLabel(user: ReturnType<typeof useUser>["user"], isLoaded: boolean): string {
  if (!isLoaded) {
    return "Loading account";
  }

  return (
    user?.fullName ??
    user?.primaryEmailAddress?.emailAddress ??
    user?.username ??
    "Shipment Pulse user"
  );
}

function appSearchResults({
  adminOperations,
  customerPage,
  showDemoAccess,
  showLocalTools,
}: {
  readonly adminOperations: AdminOperationsResult | undefined;
  readonly customerPage: ShipmentPage | undefined;
  readonly showDemoAccess: boolean;
  readonly showLocalTools: boolean;
}): readonly AppSearchResult[] {
  const routes: AppSearchResult[] = [
    {
      category: "Route",
      description: "Track active shipments, delivery risk, and proof of delivery.",
      id: "route-shipments",
      label: "Customer shipments",
      to: "/app/shipments",
    },
    {
      category: "Route",
      description: "Monitor shipment risk, exceptions, and driver workload.",
      id: "route-operations",
      label: "Operations board",
      to: "/app/admin/operations",
    },
    {
      category: "Route",
      description: "Review account and environment diagnostics.",
      id: "route-profile",
      label: "Profile",
      to: "/app/profile",
    },
  ];
  const demoRoutes: AppSearchResult[] = showDemoAccess
    ? [
        {
          category: "Route",
          description: "Switch local demo roles.",
          id: "route-demo-access",
          label: "Demo access",
          to: "/app/demo-access",
        },
      ]
    : [];
  const localRoutes: AppSearchResult[] = showLocalTools
    ? [
        {
          category: "Route",
          description: "Inspect local trace and telemetry waterfalls.",
          id: "route-telemetry",
          label: "Telemetry",
          to: "/app/telemetry",
        },
        {
          category: "Route",
          description: "Review shared component states and compositions.",
          id: "route-components",
          label: "Components",
          to: "/app/dev/components",
        },
      ]
    : [];
  const customerShipments: AppSearchResult[] =
    customerPage?.page.map((shipment) => ({
      category: "Shipment",
      description: `${shipment.laneLabel} · ${formatLabel(shipment.status)} · Risk ${formatLabel(
        shipment.riskLevel,
      )}`,
      id: `customer-shipment-${shipment._id}`,
      label: shipment.referenceCode,
      to: `/app/shipments/${shipment._id}`,
    })) ?? [];
  const adminShipments: AppSearchResult[] =
    adminOperations?.shipments.map((shipment) => ({
      category: "Admin shipment",
      description: `${shipment.laneLabel} · ${formatLabel(shipment.status)} · Risk ${formatLabel(
        shipment.riskLevel,
      )}`,
      id: `admin-shipment-${shipment._id}`,
      label: shipment.referenceCode,
      to: `/app/admin/shipments/${shipment._id}`,
    })) ?? [];
  const adminExceptions: AppSearchResult[] =
    adminOperations?.exceptions.map((exception) => {
      const shipment = adminOperations.shipments.find(
        (candidate) => candidate._id === exception.shipmentId,
      );

      return {
        category: "Exception",
        description: `${formatLabel(exception.kind)} · ${formatLabel(
          exception.severity,
        )} severity · ${formatLabel(exception.status)}`,
        id: `admin-exception-${exception._id}`,
        label: `${shipment?.referenceCode ?? "Unknown shipment"} ${exception.description}`,
        to: `/app/admin/shipments/${exception.shipmentId}`,
      };
    }) ?? [];
  const drivers: AppSearchResult[] =
    adminOperations?.driverWorkload.map((workload, index) => ({
      category: "Driver",
      description: `${String(workload.activeShipmentCount)} active shipments`,
      id: `driver-${workload.driverUserId}`,
      label: driverDisplayName(workload.driverUserId, index),
      to: "/app/admin/operations",
    })) ?? [];

  return [
    ...routes,
    ...demoRoutes,
    ...localRoutes,
    ...customerShipments,
    ...adminShipments,
    ...adminExceptions,
    ...drivers,
  ];
}

function initialsForName(name: string): string {
  const initials = name
    .split(/\s+/u)
    .filter((part) => part.length > 0)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials.length === 0 ? "SP" : initials;
}

function roleLabel(roles: readonly string[]): string {
  if (roles.length === 0) {
    return "Workspace";
  }

  return roles.map(formatLabel).join(" + ");
}

function localRoleLabel(externalAuthId: string): string | undefined {
  if (externalAuthId === "test-customer") {
    return "Customer";
  }

  if (externalAuthId === "test-admin") {
    return "Admin";
  }

  if (externalAuthId === "test-driver") {
    return "Driver";
  }

  return undefined;
}

function formatLabel(value: string): string {
  return value
    .split("_")
    .filter((part) => part.length > 0)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function driverDisplayName(driverUserId: string, index: number): string {
  return index === 0 ? "Maya Driver" : `Driver ${driverUserId.slice(-6)}`;
}
