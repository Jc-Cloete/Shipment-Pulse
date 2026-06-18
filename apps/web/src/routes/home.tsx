import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function HomeRoute(): ReactNode {
  return <Navigate to="/sign-in" />;
}
