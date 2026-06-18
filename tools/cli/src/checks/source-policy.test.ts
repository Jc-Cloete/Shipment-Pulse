import { mkdirSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkSourcePolicy,
  containsRawBrowserStorageAccess,
  containsRawEnvAccess,
  containsUnsafeLocalAuthHookAccess,
} from "./source-policy.js";

describe("source policy", () => {
  it("detects Node env property access", () => {
    const source = ["const value = process", ".env.SECRET;"].join("");
    expect(containsRawEnvAccess(source)).toBe(true);
  });

  it("detects import meta env property access", () => {
    const source = ["const value = import.meta", ".env.VITE_KEY;"].join("");
    expect(containsRawEnvAccess(source)).toBe(true);
  });

  it("allows typed config imports", () => {
    expect(containsRawEnvAccess("import { config } from '@starter/env';")).toBe(false);
  });

  it("detects local auth hook calls inside generic route functions", () => {
    expect(
      containsUnsafeLocalAuthHookAccess(`
        function AppShellContent() {
          const { selectedUser } = useLocalAuth();
          return selectedUser.displayName;
        }
      `),
    ).toBe(true);
  });

  it("detects aliased local auth hook imports inside generic route functions", () => {
    expect(
      containsUnsafeLocalAuthHookAccess(`
        import { useLocalAuth as useAccount } from "../../auth/local-auth.js";

        function AppShellContent() {
          const { selectedUser } = useAccount();
          return selectedUser.displayName;
        }
      `),
    ).toBe(true);
    expect(
      containsUnsafeLocalAuthHookAccess(`
        import * as localAuth from "../../auth/local-auth.js";

        function AppShellContent() {
          const { selectedUser } = localAuth.useLocalAuth();
          return selectedUser.displayName;
        }
      `),
    ).toBe(true);
  });

  it("allows local auth hook calls inside Local-prefixed local-only functions", () => {
    expect(
      containsUnsafeLocalAuthHookAccess(`
        function LocalAppShellContent() {
          const { selectedUser } = useLocalAuth();
          return selectedUser.displayName;
        }
      `),
    ).toBe(false);
    expect(
      containsUnsafeLocalAuthHookAccess(`
        const LocalProfileDiagnostics = () => {
          const { selectedUser } = useLocalAuth();
          return selectedUser.displayName;
        };
      `),
    ).toBe(false);
  });

  it("detects direct localStorage access", () => {
    expect(containsRawBrowserStorageAccess("window.localStorage.getItem('theme');")).toBe(true);
    expect(containsRawBrowserStorageAccess("localStorage.getItem('theme');")).toBe(true);
  });

  it("detects direct sessionStorage access", () => {
    expect(containsRawBrowserStorageAccess("globalThis.sessionStorage.clear();")).toBe(true);
    expect(containsRawBrowserStorageAccess("sessionStorage.clear();")).toBe(true);
  });

  it("allows raw env reads inside the Convex env boundary", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-convex-env-${randomUUID()}`);
    writeSourceFile(root, "convex/env.ts", ["const value = process", ".env.APP_ENV;"].join(""));

    const results = checkSourcePolicy(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });

  it("allows raw env reads inside the CLI env boundary", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-cli-env-${randomUUID()}`);
    writeSourceFile(
      root,
      "tools/cli/src/lib/env.ts",
      ["const value = process", ".env.CONVEX_STAGING_DEPLOYMENT;"].join(""),
    );

    const results = checkSourcePolicy(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });

  it("rejects raw env reads inside Convex auth config", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-convex-auth-${randomUUID()}`);
    writeSourceFile(
      root,
      "convex/auth.config.ts",
      ["const value = process", ".env.APP_ENV;"].join(""),
    );

    const results = checkSourcePolicy(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("allows direct storage only inside the web storage boundary", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-storage-${randomUUID()}`);
    writeSourceFile(
      root,
      "apps/web/src/storage/web-storage.ts",
      "window.localStorage.getItem('theme');",
    );

    const results = checkSourcePolicy(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });

  it("rejects direct storage in web routes", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-route-storage-${randomUUID()}`);
    writeSourceFile(root, "apps/web/src/routes/home.tsx", "localStorage.getItem('theme');");

    const results = checkSourcePolicy(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("rejects local auth hooks in real-environment route shells", () => {
    const root = join(tmpdir(), `shipment-pulse-source-policy-local-auth-${randomUUID()}`);
    writeSourceFile(
      root,
      "apps/web/src/routes/app/layout.tsx",
      `
        function AppShellContent() {
          const { selectedUser } = useLocalAuth();
          return selectedUser.displayName;
        }
      `,
    );

    const results = checkSourcePolicy(root);

    expect(results).toContainEqual(
      expect.objectContaining({
        ok: false,
        message:
          "apps/web/src/routes/app/layout.tsx calls useLocalAuth outside a Local* local/test-only component",
      }),
    );
  });
});

function writeSourceFile(root: string, relativePath: string, contents: string): void {
  const absolutePath = join(root, relativePath);
  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, contents, "utf8");
}
