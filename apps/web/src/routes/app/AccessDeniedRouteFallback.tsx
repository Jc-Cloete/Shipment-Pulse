import { Button, ErrorState } from "@starter/ui-web";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const accessDeniedMessage =
  "Your signed-in account does not have access to this Shipment Pulse route.";

export type AccessDeniedRouteFallbackProps = {
  readonly error: unknown;
  readonly onGoBack?: (() => void) | undefined;
};

export function AccessDeniedRouteErrorComponent({ error }: { readonly error: unknown }): ReactNode {
  return <AccessDeniedRouteFallback error={error} />;
}

export function AccessDeniedRouteFallback({
  error,
  onGoBack = goBack,
}: AccessDeniedRouteFallbackProps): ReactNode {
  const accessDenied = isAccessDeniedError(error);

  return (
    <ErrorState
      title={accessDenied ? "Access denied" : "Route unavailable"}
      description={accessDenied ? accessDeniedMessage : errorMessage(error)}
      action={
        <>
          <Button leadingIcon="arrowLeft" onClick={onGoBack} variant="secondary">
            Go back
          </Button>{" "}
          <Link to="/app/shipments">
            <Button leadingIcon="package" variant="secondary">
              Open shipments
            </Button>
          </Link>
        </>
      }
    />
  );
}

export function isAccessDeniedError(error: unknown): boolean {
  const message = errorMessage(error).toLowerCase();

  return (
    message.includes("auth required") ||
    message.includes("access required") ||
    message.includes("not assigned to driver")
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected route error occurred.";
}

function goBack(): void {
  window.history.back();
}
