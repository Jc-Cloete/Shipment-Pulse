# Phase 2 Shared Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Completed in this repository as of 2026-06-13. The unchecked boxes below are preserved historical plan text, not live task state.

**Goal:** Add the shared package foundation for typed config, core primitives, design tokens, UI contracts, domain schemas, feature flags, telemetry contracts, and dev/test boundaries.

**Architecture:** This phase creates pure TypeScript packages before app/runtime code. Packages expose named APIs through package-level exports, TypeScript project references make contract breakage visible, and the CLI verification gate gains checks for raw env access, JavaScript source files, package boundaries, and generated docs freshness.

**Tech Stack:** pnpm workspaces, TypeScript project references, Zod 4.4.3, Vitest, dependency-cruiser, custom TypeScript CLI checks.

---

## Scope

This plan implements Phase 2 from the approved design. It creates foundational packages only. It does not create Convex functions, web routes, mobile screens, telemetry collector storage, CI hardening, or cloud provisioning.

## File Structure

Create or modify:

```txt
package.json
pnpm-lock.yaml
tsconfig.json
turbo.json

packages/core/
packages/domain/
packages/env/
packages/tokens/
packages/ui-contracts/
packages/telemetry/
packages/feature-flags/
packages/dev-only/
packages/test/

tools/cli/src/checks/generated-docs.ts
tools/cli/src/checks/package-boundaries.ts
tools/cli/src/checks/source-policy.ts
tools/cli/src/commands/verify.ts

docs/CONFIGURATION.md
docs/DEPENDENCIES.md
docs/FRONTEND.md
docs/QUALITY.md
docs/generated/env-contract.md
docs/generated/package-boundaries.md
docs/generated/route-map.md
docs/generated/parity-report.md
```

## Task 1: Add Package Workspace Skeletons

**Files:**

- Modify: `package.json`
- Modify: `tsconfig.json`
- Create: `packages/*/package.json`
- Create: `packages/*/tsconfig.json`
- Create: `packages/*/src/index.ts`

- [ ] **Step 1: Add exact shared dependency**

Run:

```bash
mise exec -- pnpm add -w zod@4.4.3
```

Expected:

```txt
package.json contains "zod": "4.4.3"
pnpm-lock.yaml is updated
```

- [ ] **Step 2: Add root TypeScript references**

Replace `tsconfig.json` with:

```json
{
  "files": [],
  "references": [
    { "path": "./packages/core" },
    { "path": "./packages/domain" },
    { "path": "./packages/env" },
    { "path": "./packages/tokens" },
    { "path": "./packages/ui-contracts" },
    { "path": "./packages/telemetry" },
    { "path": "./packages/feature-flags" },
    { "path": "./packages/dev-only" },
    { "path": "./packages/test" },
    { "path": "./tools/cli" }
  ]
}
```

- [ ] **Step 3: Create package manifests and tsconfigs**

For each package below, create `package.json` with the exact package name and `tsconfig.json` with the listed references.

Shared package manifest pattern:

```json
{
  "name": "@starter/core",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  }
}
```

Create these packages by replacing only the `name` field:

```txt
@starter/core
@starter/domain
@starter/env
@starter/tokens
@starter/ui-contracts
@starter/telemetry
@starter/feature-flags
@starter/dev-only
@starter/test
```

Use this `tsconfig.json` for `@starter/core`, `@starter/env`, `@starter/tokens`, `@starter/ui-contracts`, `@starter/telemetry`, `@starter/feature-flags`, and `@starter/dev-only`:

```json
{
  "extends": "../../tsconfig.node.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "dist",
    "rootDir": "src",
    "tsBuildInfoFile": "dist/tsconfig.tsbuildinfo"
  },
  "include": ["src/**/*.ts"]
}
```

Use this `tsconfig.json` for `@starter/domain`:

```json
{
  "extends": "../../tsconfig.node.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "dist",
    "rootDir": "src",
    "tsBuildInfoFile": "dist/tsconfig.tsbuildinfo"
  },
  "references": [{ "path": "../core" }],
  "include": ["src/**/*.ts"]
}
```

Use this `tsconfig.json` for `@starter/test`:

```json
{
  "extends": "../../tsconfig.node.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "dist",
    "rootDir": "src",
    "tsBuildInfoFile": "dist/tsconfig.tsbuildinfo"
  },
  "references": [{ "path": "../core" }, { "path": "../domain" }],
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 4: Create temporary empty public APIs**

Create `src/index.ts` in each new package:

```ts
export const packageReady = true;
```

- [ ] **Step 5: Verify package skeletons**

Run:

```bash
./scripts/verify
```

Expected:

```txt
typecheck passes across root, tools, and packages
lint passes
tests pass
```

- [ ] **Step 6: Commit package skeletons**

Run:

```bash
git add package.json pnpm-lock.yaml tsconfig.json packages
git commit -m "chore: add shared package skeletons"
```

## Task 2: Implement `@starter/core`

**Files:**

- Modify: `packages/core/src/index.ts`
- Create: `packages/core/src/routes.ts`
- Create: `packages/core/src/test-ids.ts`
- Create: `packages/core/src/copy.ts`
- Create: `packages/core/src/dates.ts`
- Create: `packages/core/src/errors.ts`
- Create: `packages/core/src/routes.test.ts`
- Create: `packages/core/src/errors.test.ts`

- [ ] **Step 1: Replace core index exports**

Replace `packages/core/src/index.ts` with:

```ts
export * from "./routes.js";
export * from "./test-ids.js";
export * from "./copy.js";
export * from "./dates.js";
export * from "./errors.js";
```

- [ ] **Step 2: Add route and test-id contracts**

Create `packages/core/src/routes.ts`:

```ts
export const screenKeys = {
  authSignIn: "auth.signIn",
  authSignUp: "auth.signUp",
  appHome: "app.home",
  appProjectsIndex: "app.projects.index",
  appProjectsDetail: "app.projects.detail",
  appProfile: "app.profile",
} as const;

export type ScreenKey = (typeof screenKeys)[keyof typeof screenKeys];
```

Create `packages/core/src/test-ids.ts`:

```ts
export const testIds = {
  shell: {
    environmentBadge: "shell.environmentBadge",
    themeControl: "shell.themeControl",
  },
  projects: {
    createButton: "projects.createButton",
    nameInput: "projects.nameInput",
    descriptionInput: "projects.descriptionInput",
    submitButton: "projects.submitButton",
    archiveButton: "projects.archiveButton",
    list: "projects.list",
    loadMoreButton: "projects.loadMoreButton",
  },
  profile: {
    diagnosticsPanel: "profile.diagnosticsPanel",
  },
} as const;
```

- [ ] **Step 3: Add copy, dates, and typed errors**

Create `packages/core/src/copy.ts`:

```ts
export const copy = {
  appName: "Agent Starter",
  projects: {
    title: "Projects",
    empty: "No projects yet.",
    create: "Create project",
    archive: "Archive project",
  },
  errors: {
    generic: "Something went wrong.",
    authRequired: "Sign in to continue.",
    forbidden: "You do not have access to this resource.",
    notFound: "The requested resource was not found.",
  },
} as const;
```

Create `packages/core/src/dates.ts`:

```ts
export type Clock = {
  now(): number;
};

export const systemClock: Clock = {
  now: () => Date.now(),
};

export function createFixedClock(timestampMs: number): Clock {
  return {
    now: () => timestampMs,
  };
}

export function formatDateTime(timestampMs: number, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestampMs));
}
```

Create `packages/core/src/errors.ts`:

```ts
export const appErrorCodes = {
  validation: "validation",
  authRequired: "auth_required",
  forbidden: "forbidden",
  notFound: "not_found",
  conflict: "conflict",
  unexpected: "unexpected",
} as const;

export type AppErrorCode = (typeof appErrorCodes)[keyof typeof appErrorCodes];

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly safeMessage: string;

  constructor(code: AppErrorCode, safeMessage: string) {
    super(safeMessage);
    this.name = "AppError";
    this.code = code;
    this.safeMessage = safeMessage;
  }
}

export function toSafeErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.safeMessage;
  }

  return "Something went wrong.";
}
```

- [ ] **Step 4: Add core tests**

Create `packages/core/src/routes.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { screenKeys } from "./routes.js";
import { testIds } from "./test-ids.js";

describe("core route and test id contracts", () => {
  it("uses stable route keys", () => {
    expect(screenKeys.appProjectsIndex).toBe("app.projects.index");
    expect(screenKeys.appProjectsDetail).toBe("app.projects.detail");
  });

  it("uses stable project test ids", () => {
    expect(testIds.projects.createButton).toBe("projects.createButton");
  });
});
```

Create `packages/core/src/errors.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { AppError, appErrorCodes, toSafeErrorMessage } from "./errors.js";

describe("AppError", () => {
  it("exposes safe messages", () => {
    const error = new AppError(appErrorCodes.forbidden, "No access");
    expect(toSafeErrorMessage(error)).toBe("No access");
  });

  it("hides unknown error messages", () => {
    expect(toSafeErrorMessage(new Error("database password leaked"))).toBe("Something went wrong.");
  });
});
```

- [ ] **Step 5: Verify core package**

Run:

```bash
./scripts/verify
```

Expected:

```txt
core tests pass
typecheck passes
```

- [ ] **Step 6: Commit core package**

Run:

```bash
git add packages/core
git commit -m "feat: add core contracts"
```

## Task 3: Implement `@starter/env`

**Files:**

- Modify: `packages/env/package.json`
- Modify: `packages/env/src/index.ts`
- Create: `packages/env/src/app-env.ts`
- Create: `packages/env/src/env-matrix.ts`
- Create: `packages/env/src/validate.ts`
- Create: `packages/env/src/env-matrix.test.ts`
- Modify: `docs/CONFIGURATION.md`
- Modify: `docs/generated/env-contract.md`

- [ ] **Step 1: Add env source files**

Update `packages/env/package.json` so the package owns its validation dependency:

```json
{
  "name": "@starter/env",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "zod": "4.4.3"
  }
}
```

Replace `packages/env/src/index.ts` with:

```ts
export * from "./app-env.js";
export * from "./env-matrix.js";
export * from "./validate.js";
```

Create `packages/env/src/app-env.ts`:

```ts
import { z } from "zod";

export const appEnvSchema = z.enum(["local", "test", "staging", "production"]);
export type AppEnv = z.infer<typeof appEnvSchema>;
```

Create `packages/env/src/env-matrix.ts`:

```ts
import type { AppEnv } from "./app-env.js";

export type EnvVisibility = "public" | "secret";
export type EnvSurface = "web" | "mobile" | "convex" | "ci" | "vercel" | "eas" | "scripts";

export type EnvVariableDefinition = {
  readonly name: string;
  readonly description: string;
  readonly visibility: EnvVisibility;
  readonly requiredIn: readonly AppEnv[];
  readonly surfaces: readonly EnvSurface[];
  readonly optional: boolean;
};

export const envMatrix = [
  {
    name: "APP_ENV",
    description: "Explicit application environment. Do not use NODE_ENV for app behavior.",
    visibility: "public",
    requiredIn: ["local", "test", "staging", "production"],
    surfaces: ["web", "mobile", "convex", "ci", "vercel", "eas", "scripts"],
    optional: false,
  },
  {
    name: "PUBLIC_CONVEX_URL",
    description: "Public Convex client URL for the active environment.",
    visibility: "public",
    requiredIn: ["staging", "production"],
    surfaces: ["web", "mobile", "vercel", "eas"],
    optional: false,
  },
  {
    name: "PUBLIC_CLERK_PUBLISHABLE_KEY",
    description: "Public Clerk publishable key for real auth environments.",
    visibility: "public",
    requiredIn: ["staging", "production"],
    surfaces: ["web", "mobile", "vercel", "eas"],
    optional: false,
  },
  {
    name: "CLERK_SECRET_KEY",
    description: "Secret Clerk key used only by server-side or provisioning flows.",
    visibility: "secret",
    requiredIn: ["staging", "production"],
    surfaces: ["ci", "vercel"],
    optional: false,
  },
] as const satisfies readonly EnvVariableDefinition[];
```

Create `packages/env/src/validate.ts`:

```ts
import { z } from "zod";
import { appEnvSchema, type AppEnv } from "./app-env.js";
import { envMatrix } from "./env-matrix.js";

export type RawEnv = Record<string, string | undefined>;

export type ValidatedBaseEnv = {
  readonly appEnv: AppEnv;
};

export function validateBaseEnv(rawEnv: RawEnv): ValidatedBaseEnv {
  const appEnv = appEnvSchema.parse(rawEnv["APP_ENV"]);
  return { appEnv };
}

export function missingRequiredVariables(rawEnv: RawEnv, appEnv: AppEnv): readonly string[] {
  return envMatrix
    .filter((definition) => definition.requiredIn.includes(appEnv))
    .filter((definition) => !definition.optional)
    .filter((definition) => rawEnv[definition.name] === undefined || rawEnv[definition.name] === "")
    .map((definition) => definition.name);
}

export function requireNoMissingVariables(rawEnv: RawEnv): void {
  const { appEnv } = validateBaseEnv(rawEnv);
  const missing = missingRequiredVariables(rawEnv, appEnv);

  if (missing.length > 0) {
    throw new Error(`Missing required config: ${missing.join(", ")}`);
  }
}
```

- [ ] **Step 2: Add env tests**

Create `packages/env/src/env-matrix.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { envMatrix } from "./env-matrix.js";
import { missingRequiredVariables, validateBaseEnv } from "./validate.js";

describe("env matrix", () => {
  it("requires APP_ENV everywhere", () => {
    const appEnv = envMatrix.find((definition) => definition.name === "APP_ENV");
    expect(appEnv?.requiredIn).toEqual(["local", "test", "staging", "production"]);
  });

  it("validates explicit app env", () => {
    expect(validateBaseEnv({ APP_ENV: "local" })).toEqual({ appEnv: "local" });
  });

  it("reports missing production variables", () => {
    expect(missingRequiredVariables({ APP_ENV: "production" }, "production")).toEqual([
      "PUBLIC_CONVEX_URL",
      "PUBLIC_CLERK_PUBLISHABLE_KEY",
      "CLERK_SECRET_KEY",
    ]);
  });
});
```

- [ ] **Step 3: Update env docs**

Update `docs/CONFIGURATION.md` by appending:

```markdown
## Phase 2 Env Matrix

The canonical env matrix lives in `packages/env/src/env-matrix.ts`.

Rules:

- `APP_ENV` is the application environment source of truth.
- `NODE_ENV` must not drive app behavior.
- App code imports typed config objects instead of raw env values.
- Public env prefixes such as `VITE_*` and `EXPO_PUBLIC_*` are implementation details hidden behind env modules.
```

Replace `docs/generated/env-contract.md` with:

```markdown
# Env Contract

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

| Name                           | Visibility | Required In                      | Surfaces                                      |
| ------------------------------ | ---------- | -------------------------------- | --------------------------------------------- |
| `APP_ENV`                      | public     | local, test, staging, production | web, mobile, convex, ci, vercel, eas, scripts |
| `PUBLIC_CONVEX_URL`            | public     | staging, production              | web, mobile, vercel, eas                      |
| `PUBLIC_CLERK_PUBLISHABLE_KEY` | public     | staging, production              | web, mobile, vercel, eas                      |
| `CLERK_SECRET_KEY`             | secret     | staging, production              | ci, vercel                                    |
```

- [ ] **Step 4: Verify env package**

Run:

```bash
./scripts/verify
```

Expected:

```txt
env tests pass
typecheck passes
```

- [ ] **Step 5: Commit env package**

Run:

```bash
git add packages/env docs/CONFIGURATION.md docs/generated/env-contract.md
git commit -m "feat: add typed env matrix"
```

## Task 4: Implement Design Tokens and UI Contracts

**Files:**

- Modify: `packages/tokens/src/index.ts`
- Create: `packages/tokens/src/themes.ts`
- Create: `packages/tokens/src/tokens.test.ts`
- Modify: `packages/ui-contracts/src/index.ts`
- Create: `packages/ui-contracts/src/components.ts`
- Create: `packages/ui-contracts/src/forms.ts`
- Create: `packages/ui-contracts/src/contracts.test.ts`
- Modify: `docs/FRONTEND.md`

- [ ] **Step 1: Add token themes**

Replace `packages/tokens/src/index.ts` with:

```ts
export * from "./themes.js";
```

Create `packages/tokens/src/themes.ts`:

```ts
export const themeModes = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof themeModes)[number];

export type SemanticTheme = {
  readonly color: {
    readonly surface: string;
    readonly surfaceRaised: string;
    readonly text: string;
    readonly textMuted: string;
    readonly border: string;
    readonly primary: string;
    readonly primaryText: string;
    readonly danger: string;
    readonly dangerText: string;
    readonly focus: string;
  };
  readonly space: {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
  };
  readonly radius: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
  };
};

export const lightTheme: SemanticTheme = {
  color: {
    surface: "#ffffff",
    surfaceRaised: "#f7f7f8",
    text: "#111827",
    textMuted: "#4b5563",
    border: "#d1d5db",
    primary: "#0f766e",
    primaryText: "#ffffff",
    danger: "#b91c1c",
    dangerText: "#ffffff",
    focus: "#2563eb",
  },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  radius: { sm: 4, md: 8, lg: 12 },
};

export const darkTheme: SemanticTheme = {
  color: {
    surface: "#111827",
    surfaceRaised: "#1f2937",
    text: "#f9fafb",
    textMuted: "#d1d5db",
    border: "#374151",
    primary: "#2dd4bf",
    primaryText: "#042f2e",
    danger: "#f87171",
    dangerText: "#450a0a",
    focus: "#60a5fa",
  },
  space: lightTheme.space,
  radius: lightTheme.radius,
};
```

- [ ] **Step 2: Add UI contracts**

Replace `packages/ui-contracts/src/index.ts` with:

```ts
export * from "./components.js";
export * from "./forms.js";
```

Create `packages/ui-contracts/src/components.ts`:

```ts
export const buttonVariants = ["primary", "secondary", "ghost"] as const;
export const buttonSizes = ["sm", "md", "lg"] as const;
export const componentTones = ["neutral", "danger"] as const;

export type ButtonVariant = (typeof buttonVariants)[number];
export type ButtonSize = (typeof buttonSizes)[number];
export type ComponentTone = (typeof componentTones)[number];

export type ButtonContract = {
  readonly variant: ButtonVariant;
  readonly size: ButtonSize;
  readonly tone: ComponentTone;
  readonly disabled?: boolean;
  readonly loading?: boolean;
};
```

Create `packages/ui-contracts/src/forms.ts`:

```ts
export const fieldStates = ["default", "error", "success"] as const;
export type FieldState = (typeof fieldStates)[number];

export type FieldContract = {
  readonly id: string;
  readonly label: string;
  readonly helpText?: string;
  readonly error?: string;
  readonly state: FieldState;
  readonly required?: boolean;
};
```

- [ ] **Step 3: Add token and contract tests**

Create `packages/tokens/src/tokens.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { darkTheme, lightTheme, themeModes } from "./themes.js";

describe("themes", () => {
  it("supports system, light, and dark", () => {
    expect(themeModes).toEqual(["system", "light", "dark"]);
  });

  it("keeps semantic token shape aligned", () => {
    expect(Object.keys(darkTheme.color)).toEqual(Object.keys(lightTheme.color));
  });
});
```

Create `packages/ui-contracts/src/contracts.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { buttonSizes, buttonVariants, fieldStates } from "./index.js";

describe("ui contracts", () => {
  it("defines button variants and sizes", () => {
    expect(buttonVariants).toEqual(["primary", "secondary", "ghost"]);
    expect(buttonSizes).toEqual(["sm", "md", "lg"]);
  });

  it("defines field states", () => {
    expect(fieldStates).toEqual(["default", "error", "success"]);
  });
});
```

- [ ] **Step 4: Update frontend docs**

Append to `docs/FRONTEND.md`:

```markdown
## Phase 2 Design Foundation

- `@starter/tokens` owns semantic light/dark themes.
- `@starter/ui-contracts` owns shared component variants and field contracts.
- Web and mobile implementations must consume these contracts instead of inventing local variants.
```

- [ ] **Step 5: Verify UI foundation**

Run:

```bash
./scripts/verify
```

Expected:

```txt
token and ui-contract tests pass
```

- [ ] **Step 6: Commit tokens and UI contracts**

Run:

```bash
git add packages/tokens packages/ui-contracts docs/FRONTEND.md
git commit -m "feat: add design tokens and ui contracts"
```

## Task 5: Implement Domain, Feature Flags, and Telemetry Contracts

**Files:**

- Modify: `packages/domain/package.json`
- Modify: `packages/domain/src/index.ts`
- Create: `packages/domain/src/project-form.ts`
- Create: `packages/domain/src/project-form.test.ts`
- Modify: `packages/feature-flags/package.json`
- Modify: `packages/feature-flags/src/index.ts`
- Create: `packages/feature-flags/src/flags.ts`
- Create: `packages/feature-flags/src/flags.test.ts`
- Modify: `packages/telemetry/src/index.ts`
- Create: `packages/telemetry/src/context.ts`
- Create: `packages/telemetry/src/events.ts`
- Create: `packages/telemetry/src/redaction.ts`
- Create: `packages/telemetry/src/events.test.ts`

- [ ] **Step 1: Add domain project form schema**

Update `packages/domain/package.json` so the package owns its validation dependency:

```json
{
  "name": "@starter/domain",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "zod": "4.4.3"
  }
}
```

Replace `packages/domain/src/index.ts` with:

```ts
export * from "./project-form.js";
```

Create `packages/domain/src/project-form.ts`:

```ts
import { z } from "zod";

export const projectFormSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const projectFieldNames = ["name", "description"] as const;
export type ProjectFieldName = (typeof projectFieldNames)[number];
```

Create `packages/domain/src/project-form.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { projectFormSchema } from "./project-form.js";

describe("projectFormSchema", () => {
  it("accepts a valid project", () => {
    expect(projectFormSchema.parse({ name: "Launch", description: "Build the app" })).toEqual({
      name: "Launch",
      description: "Build the app",
    });
  });

  it("rejects an empty name", () => {
    expect(() => projectFormSchema.parse({ name: "" })).toThrow();
  });
});
```

- [ ] **Step 2: Add typed feature flags**

Update `packages/feature-flags/package.json` so package-name imports resolve through workspace metadata:

```json
{
  "name": "@starter/feature-flags",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@starter/env": "workspace:*"
  }
}
```

Replace `packages/feature-flags/src/index.ts` with:

```ts
export * from "./flags.js";
```

Create `packages/feature-flags/src/flags.ts`:

```ts
import type { AppEnv } from "@starter/env";

export const featureFlagKeys = ["componentGallery", "localTraceViewerLink"] as const;
export type FeatureFlagKey = (typeof featureFlagKeys)[number];

export type FeatureFlagSet = Record<FeatureFlagKey, boolean>;

export const defaultFeatureFlagsByEnv: Record<AppEnv, FeatureFlagSet> = {
  local: { componentGallery: true, localTraceViewerLink: true },
  test: { componentGallery: true, localTraceViewerLink: true },
  staging: { componentGallery: false, localTraceViewerLink: false },
  production: { componentGallery: false, localTraceViewerLink: false },
};
```

Create `packages/feature-flags/tsconfig.json` with this content so the package can import `@starter/env`:

```json
{
  "extends": "../../tsconfig.node.json",
  "compilerOptions": {
    "composite": true,
    "outDir": "dist",
    "rootDir": "src",
    "tsBuildInfoFile": "dist/tsconfig.tsbuildinfo"
  },
  "references": [{ "path": "../env" }],
  "include": ["src/**/*.ts"]
}
```

Create `packages/feature-flags/src/flags.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { defaultFeatureFlagsByEnv } from "./flags.js";

describe("feature flags", () => {
  it("enables dev tools locally", () => {
    expect(defaultFeatureFlagsByEnv.local.componentGallery).toBe(true);
  });

  it("disables dev tools in production", () => {
    expect(defaultFeatureFlagsByEnv.production.componentGallery).toBe(false);
    expect(defaultFeatureFlagsByEnv.production.localTraceViewerLink).toBe(false);
  });
});
```

- [ ] **Step 3: Add telemetry contracts**

Replace `packages/telemetry/src/index.ts` with:

```ts
export * from "./context.js";
export * from "./events.js";
export * from "./redaction.js";
```

Create `packages/telemetry/src/context.ts`:

```ts
export type TelemetryPlatform = "web" | "mobile" | "convex" | "tooling";

export type TelemetryContext = {
  readonly traceId: string;
  readonly sessionId: string;
  readonly userId?: string;
  readonly appEnv: "local" | "test" | "staging" | "production";
  readonly platform: TelemetryPlatform;
  readonly routeOrScreen: string;
  readonly appVersion: string;
  readonly gitSha: string;
};
```

Create `packages/telemetry/src/events.ts`:

```ts
import type { TelemetryContext } from "./context.js";

export type TelemetryStatus = "ok" | "error";

export type TelemetryEvent = {
  readonly name: string;
  readonly timestampMs: number;
  readonly context: TelemetryContext;
  readonly status: TelemetryStatus;
  readonly attributes: Record<string, string | number | boolean>;
};

export function createTelemetryEvent(input: TelemetryEvent): TelemetryEvent {
  return input;
}
```

Create `packages/telemetry/src/redaction.ts`:

```ts
const blockedAttributeNames = new Set(["password", "token", "secret", "authorization"]);

export function assertSafeTelemetryAttributes(
  attributes: Record<string, string | number | boolean>,
): void {
  for (const key of Object.keys(attributes)) {
    if (blockedAttributeNames.has(key.toLowerCase())) {
      throw new Error(`Unsafe telemetry attribute: ${key}`);
    }
  }
}
```

Create `packages/telemetry/src/events.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createTelemetryEvent } from "./events.js";
import { assertSafeTelemetryAttributes } from "./redaction.js";

const context = {
  traceId: "trace_1",
  sessionId: "session_1",
  appEnv: "local" as const,
  platform: "web" as const,
  routeOrScreen: "app.projects.index",
  appVersion: "0.0.0",
  gitSha: "local",
};

describe("telemetry contracts", () => {
  it("creates a typed event", () => {
    expect(
      createTelemetryEvent({
        name: "project.created",
        timestampMs: 1,
        context,
        status: "ok",
        attributes: { projectNameLength: 7 },
      }).name,
    ).toBe("project.created");
  });

  it("blocks unsafe attributes", () => {
    expect(() => assertSafeTelemetryAttributes({ token: "secret" })).toThrow(
      "Unsafe telemetry attribute: token",
    );
  });
});
```

- [ ] **Step 4: Verify contracts**

Run:

```bash
./scripts/verify
```

Expected:

```txt
domain, feature flag, and telemetry tests pass
```

- [ ] **Step 5: Commit contracts**

Run:

```bash
git add packages/domain packages/feature-flags packages/telemetry
git commit -m "feat: add domain flags and telemetry contracts"
```

## Task 6: Add Dev/Test Package Boundaries

**Files:**

- Modify: `packages/dev-only/src/index.ts`
- Modify: `packages/test/package.json`
- Modify: `packages/test/src/index.ts`
- Create: `packages/test/src/deterministic-users.ts`
- Create: `packages/test/src/test-clock.ts`
- Create: `packages/test/src/test-fixtures.test.ts`
- Modify: `docs/QUALITY.md`

- [ ] **Step 1: Add dev-only marker**

Replace `packages/dev-only/src/index.ts` with:

```ts
export const devOnlyBoundary = "dev-only" as const;
```

- [ ] **Step 2: Add test fixtures**

Update `packages/test/package.json` so shared test helpers can import package-name APIs:

```json
{
  "name": "@starter/test",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  },
  "dependencies": {
    "@starter/core": "workspace:*"
  }
}
```

Replace `packages/test/src/index.ts` with:

```ts
export * from "./deterministic-users.js";
export * from "./test-clock.js";
```

Create `packages/test/src/deterministic-users.ts`:

```ts
export const deterministicUsers = {
  userA: {
    externalAuthProvider: "test",
    externalAuthId: "test-user-a",
    email: "test-user-a@example.test",
    displayName: "Test User A",
  },
  userB: {
    externalAuthProvider: "test",
    externalAuthId: "test-user-b",
    email: "test-user-b@example.test",
    displayName: "Test User B",
  },
} as const;
```

Create `packages/test/src/test-clock.ts`:

```ts
import { createFixedClock } from "@starter/core";

export const fixedTestTimestampMs = 1_787_443_200_000;
export const fixedTestClock = createFixedClock(fixedTestTimestampMs);
```

Create `packages/test/src/test-fixtures.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { deterministicUsers, fixedTestClock, fixedTestTimestampMs } from "./index.js";

describe("test fixtures", () => {
  it("provides stable deterministic users", () => {
    expect(deterministicUsers.userA.email).toBe("test-user-a@example.test");
  });

  it("provides a fixed clock", () => {
    expect(fixedTestClock.now()).toBe(fixedTestTimestampMs);
  });
});
```

- [ ] **Step 3: Update quality docs**

Append to `docs/QUALITY.md`:

```markdown
## Phase 2 Boundaries

- `@starter/test` is test-only and must not be imported by production code.
- `@starter/dev-only` is local/test-only and must be blocked from staging and production paths.
- Future boundary checks must enforce these rules mechanically.
```

- [ ] **Step 4: Verify dev/test packages**

Run:

```bash
./scripts/verify
```

Expected:

```txt
all package tests pass
```

- [ ] **Step 5: Commit dev/test boundaries**

Run:

```bash
git add packages/dev-only packages/test docs/QUALITY.md
git commit -m "feat: add dev and test boundaries"
```

## Task 7: Extend CLI Verification for Source and Boundary Policy

**Files:**

- Create: `tools/cli/src/checks/source-policy.ts`
- Create: `tools/cli/src/checks/package-boundaries.ts`
- Create: `tools/cli/src/checks/generated-docs.ts`
- Create: `tools/cli/src/checks/source-policy.test.ts`
- Modify: `tools/cli/src/commands/verify.ts`
- Modify: `docs/generated/package-boundaries.md`
- Modify: `docs/generated/route-map.md`
- Modify: `docs/generated/parity-report.md`

- [ ] **Step 1: Add source policy check**

Create `tools/cli/src/checks/source-policy.ts`:

```ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as ts from "typescript";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";

export function checkSourcePolicy(root: string): readonly CheckResult[] {
  const files = listFiles(root).filter(isTypeScriptSourceFile);
  const violations = files.filter((file) => {
    if (file.startsWith("packages/env/")) {
      return false;
    }

    const source = readFileSync(join(root, file), "utf8");
    return containsRawEnvAccess(source);
  });

  if (violations.length === 0) {
    return [passingCheck("source-policy", "no raw env access outside env package")];
  }

  return violations.map((file) => failingCheck("source-policy", `${file} uses raw env access`));
}

function isTypeScriptSourceFile(file: string): boolean {
  return (file.endsWith(".ts") || file.endsWith(".tsx")) && !file.endsWith(".d.ts");
}

export function containsRawEnvAccess(source: string): boolean {
  const sourceFile = ts.createSourceFile(
    "source.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );

  let foundRawEnvAccess = false;

  function visit(node: ts.Node): void {
    if (foundRawEnvAccess) {
      return;
    }

    if (ts.isPropertyAccessExpression(node) && isRawEnvExpression(node)) {
      foundRawEnvAccess = true;
      return;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return foundRawEnvAccess;
}

function isRawEnvExpression(node: ts.PropertyAccessExpression): boolean {
  if (node.name.text !== "env") {
    return false;
  }

  if (ts.isIdentifier(node.expression) && node.expression.text === "process") {
    return true;
  }

  if (ts.isMetaProperty(node.expression)) {
    return (
      node.expression.keywordToken === ts.SyntaxKind.ImportKeyword &&
      node.expression.name.text === "meta"
    );
  }

  return false;
}
```

- [ ] **Step 2: Add simple package-boundary and generated-doc checks**

Create `tools/cli/src/checks/package-boundaries.ts`:

```ts
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const requiredPackages = [
  "packages/core/package.json",
  "packages/domain/package.json",
  "packages/env/package.json",
  "packages/tokens/package.json",
  "packages/ui-contracts/package.json",
  "packages/telemetry/package.json",
  "packages/feature-flags/package.json",
  "packages/dev-only/package.json",
  "packages/test/package.json",
] as const;

export function checkPackageBoundaries(root: string): readonly CheckResult[] {
  const missing = requiredPackages.filter((path) => !pathExists(root, path));

  if (missing.length === 0) {
    return [passingCheck("package-boundaries", "required shared packages exist")];
  }

  return missing.map((path) => failingCheck("package-boundaries", `${path} is missing`));
}
```

Create `tools/cli/src/checks/generated-docs.ts`:

```ts
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const generatedDocs = [
  "docs/generated/env-contract.md",
  "docs/generated/package-boundaries.md",
  "docs/generated/route-map.md",
  "docs/generated/parity-report.md",
  "docs/generated/schema-summary.md",
  "docs/generated/dependency-inventory.md",
] as const;

export function checkGeneratedDocs(root: string): readonly CheckResult[] {
  const missing = generatedDocs.filter((path) => !pathExists(root, path));

  if (missing.length === 0) {
    return [passingCheck("generated-docs", "template-safe generated docs exist")];
  }

  return missing.map((path) => failingCheck("generated-docs", `${path} is missing`));
}
```

- [ ] **Step 3: Wire the new checks**

Update `tools/cli/src/commands/verify.ts`:

```ts
import { checkDocsStructure } from "../checks/docs-structure.js";
import { checkForbiddenFiles } from "../checks/forbidden-files.js";
import { checkGeneratedDocs } from "../checks/generated-docs.js";
import { checkPackageBoundaries } from "../checks/package-boundaries.js";
import { checkSourcePolicy } from "../checks/source-policy.js";
import { type CommandResult } from "../lib/check-result.js";

export function runVerify(root: string): CommandResult {
  const checks = [
    ...checkDocsStructure(root),
    ...checkForbiddenFiles(root),
    ...checkGeneratedDocs(root),
    ...checkPackageBoundaries(root),
    ...checkSourcePolicy(root),
  ];

  return {
    title: "Verification",
    ok: checks.every((check) => check.ok),
    checks,
  };
}
```

- [ ] **Step 4: Add source policy tests**

Create `tools/cli/src/checks/source-policy.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { containsRawEnvAccess } from "./source-policy.js";

describe("source policy", () => {
  it("detects process.env access", () => {
    expect(containsRawEnvAccess("const value = process.env.SECRET;")).toBe(true);
  });

  it("detects import.meta.env access", () => {
    expect(containsRawEnvAccess("const value = import.meta.env.VITE_KEY;")).toBe(true);
  });

  it("allows typed config imports", () => {
    expect(containsRawEnvAccess("import { config } from '@starter/env';")).toBe(false);
  });
});
```

- [ ] **Step 5: Update generated docs**

Replace `docs/generated/package-boundaries.md` with:

```markdown
# Package Boundaries

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

| Package                  | Boundary                                   |
| ------------------------ | ------------------------------------------ |
| `@starter/core`          | Pure TypeScript primitives only            |
| `@starter/domain`        | Product/domain schemas and logic           |
| `@starter/env`           | Raw env access and typed config validation |
| `@starter/tokens`        | Design tokens and themes                   |
| `@starter/ui-contracts`  | Shared UI prop and variant contracts       |
| `@starter/telemetry`     | Typed telemetry contracts                  |
| `@starter/feature-flags` | Typed feature flags                        |
| `@starter/dev-only`      | Local/test-only helpers                    |
| `@starter/test`          | Test-only helpers                          |
```

Replace `docs/generated/route-map.md` with:

```markdown
# Route Map

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

| Key                   | Purpose                 |
| --------------------- | ----------------------- |
| `auth.signIn`         | Sign in                 |
| `auth.signUp`         | Sign up                 |
| `app.home`            | Signed-in home          |
| `app.projects.index`  | Project list            |
| `app.projects.detail` | Project detail/edit     |
| `app.profile`         | Profile and diagnostics |
```

Replace `docs/generated/parity-report.md` with:

```markdown
# Web/Mobile Parity Report

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 2 defines shared contracts for routes, test IDs, tokens, forms, and telemetry. Web/mobile parity checks begin once both app shells exist.
```

- [ ] **Step 6: Verify extended checks**

Run:

```bash
./scripts/verify
```

Expected:

```txt
verify reports generated-docs, package-boundaries, and source-policy pass
```

- [ ] **Step 7: Commit verification extensions**

Run:

```bash
git add tools/cli docs/generated
git commit -m "chore: extend foundation verification"
```

## Task 8: Final Phase 2 Verification

**Files:**

- Modify only if verification exposes a concrete defect.

- [ ] **Step 1: Run complete verification**

Run:

```bash
./scripts/verify
```

Expected:

```txt
all checks pass
```

- [ ] **Step 2: Confirm package imports remain clean**

Run:

```bash
rg -n "process\\.env|import\\.meta\\.env" packages tools convex apps || true
```

Expected:

```txt
no raw env access outside packages/env
```

- [ ] **Step 3: Confirm no JavaScript source exists**

Run:

```bash
find packages tools convex apps -type f \( -name "*.js" -o -name "*.jsx" \) 2>/dev/null
```

Expected:

```txt
no output
```

- [ ] **Step 4: Commit fixes if verification required changes**

If files changed during final verification, run:

```bash
git add .
git commit -m "chore: stabilize phase 2 foundation"
```

If no files changed, do not create an empty commit.

## Completion Criteria

Phase 2 is complete when:

- All shared foundation packages exist.
- `@starter/core`, `@starter/env`, `@starter/tokens`, `@starter/ui-contracts`, `@starter/domain`, `@starter/feature-flags`, `@starter/telemetry`, `@starter/dev-only`, and `@starter/test` typecheck.
- Domain, env, tokens, UI contracts, feature flags, telemetry, and test fixture tests pass.
- `./scripts/verify` exits 0.
- Generated docs reflect Phase 2 package boundaries and route keys.
- No raw env access exists outside `@starter/env`.
- No JavaScript or JSX source files exist.
