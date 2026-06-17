import type { ReactNode } from "react";
import { SignInSurface } from "../auth/AuthSurfaces.js";
import { WebAuthProvider } from "../auth/WebAuthProvider.js";

export function SignInRoute(): ReactNode {
  return (
    <WebAuthProvider>
      <SignInSurface />
    </WebAuthProvider>
  );
}
