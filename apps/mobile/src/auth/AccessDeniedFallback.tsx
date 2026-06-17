import { Button, Container, ErrorState, Screen, Stack } from "@starter/ui-mobile";
import { useRouter } from "expo-router";
import { Component, type ReactNode } from "react";
import { useTheme } from "../theme/ThemeProvider";

const accessDeniedMessage =
  "Your signed-in account does not have access to this Shipment Pulse mobile route.";

const driverHomeHref = "/(app)/driver";

export type AccessDeniedFallbackProps = {
  readonly error: unknown;
  readonly onGoBack: () => void;
  readonly onOpenDriver: () => void;
};

export function AccessDeniedFallback({
  error,
  onGoBack,
  onOpenDriver,
}: AccessDeniedFallbackProps): ReactNode {
  const { resolvedMode } = useTheme();
  const accessDenied = isMobileAccessDeniedError(error);

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <ErrorState
          title={accessDenied ? "Access denied" : "Route unavailable"}
          description={accessDenied ? accessDeniedMessage : errorMessage(error)}
          action={
            <Stack gap="sm">
              <Button onPress={onGoBack} variant="secondary">
                Go back
              </Button>
              <Button onPress={onOpenDriver} variant="ghost">
                Open driver work
              </Button>
            </Stack>
          }
        />
      </Container>
    </Screen>
  );
}

export function MobileProtectedRouteBoundary({
  children,
}: {
  readonly children: ReactNode;
}): ReactNode {
  const router = useRouter();

  return (
    <MobileRouteErrorBoundary
      onGoBack={() => {
        if (router.canGoBack()) {
          router.back();
          return;
        }

        router.replace(driverHomeHref);
      }}
      onOpenDriver={() => {
        router.replace(driverHomeHref);
      }}
    >
      {children}
    </MobileRouteErrorBoundary>
  );
}

export type MobileRouteErrorBoundaryProps = {
  readonly children: ReactNode;
  readonly onGoBack: () => void;
  readonly onOpenDriver: () => void;
};

type MobileRouteErrorBoundaryState = {
  readonly caughtError: unknown;
  readonly hasError: boolean;
};

export class MobileRouteErrorBoundary extends Component<
  MobileRouteErrorBoundaryProps,
  MobileRouteErrorBoundaryState
> {
  override readonly state: MobileRouteErrorBoundaryState = {
    caughtError: undefined,
    hasError: false,
  };

  static getDerivedStateFromError(error: unknown): MobileRouteErrorBoundaryState {
    return { caughtError: error, hasError: true };
  }

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <AccessDeniedFallback
          error={this.state.caughtError}
          onGoBack={this.handleGoBack}
          onOpenDriver={this.handleOpenDriver}
        />
      );
    }

    return this.props.children;
  }

  private readonly handleGoBack = (): void => {
    this.setState({ caughtError: undefined, hasError: false });
    this.props.onGoBack();
  };

  private readonly handleOpenDriver = (): void => {
    this.setState({ caughtError: undefined, hasError: false });
    this.props.onOpenDriver();
  };
}

export function isMobileAccessDeniedError(error: unknown): boolean {
  const message = errorMessage(error).toLowerCase();

  return (
    message.includes("auth required") ||
    message.includes("access required") ||
    message.includes("not assigned to driver")
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return error;
  }

  return "An unexpected mobile route error occurred.";
}
