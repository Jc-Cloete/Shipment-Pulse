import type { ReactNode } from "react";
import { SignUpSurface } from "../auth/AuthSurfaces.js";
import { WebAuthProvider } from "../auth/WebAuthProvider.js";

export function SignUpRoute(): ReactNode {
  return (
    <WebAuthProvider>
      <SignUpSurface />
    </WebAuthProvider>
  );
}
