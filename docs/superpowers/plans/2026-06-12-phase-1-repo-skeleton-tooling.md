# Phase 1 Repo Skeleton and Tooling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> Implementation status: Completed in this repository as of 2026-06-13. The unchecked boxes below are preserved historical plan text, not live task state.

**Goal:** Create the public-template repository skeleton, strict TypeScript tooling, documentation foundation, and first verification shell that later implementation phases will build on.

**Architecture:** This phase creates the monorepo control plane before app/backend code. Shell shims delegate to a typed TypeScript CLI under `tools/cli`, and `./scripts/verify` becomes the first enforceable gate for structure, docs, generated-state separation, source-file policy, and TypeScript health.

**Tech Stack:** Node 24 LTS, pnpm 11, Turborepo, TypeScript 6, tsx, Vitest, ESLint flat config, Prettier, dependency-cruiser, mise, GitHub Actions.

---

## Scope

This is Plan 1 for the approved design in `docs/superpowers/specs/2026-06-12-agent-first-web-mobile-starter-design.md`.

This plan implements:

- Repository metadata and root toolchain files.
- Strict TypeScript configuration.
- Minimal `tools/cli` package.
- Shell shims for `doctor`, `verify`, `status`, and `start`.
- Documentation foundation using the `document-codebase` model.
- Template-safe generated docs.
- Initial GitHub Actions and Dependabot configuration.
- First passing verification gate.

This plan does not implement web, mobile, Convex, Clerk, UI packages, telemetry collector, trace viewer, or cloud provisioning. Those are separate plans because each is an independent subsystem.

## File Structure

Create or modify these files:

```txt
.editorconfig
.gitignore
.mise.toml
.npmrc
.prettierignore
.prettierrc.json
AGENTS.md
ARCHITECTURE.md
LICENSE
README.md
eslint.config.mjs
package.json
pnpm-workspace.yaml
tsconfig.base.json
tsconfig.json
tsconfig.node.json
turbo.json

.github/dependabot.yml
.github/workflows/ci.yml
.github/workflows/public-release.yml

docs/CONFIGURATION.md
docs/DEPENDENCIES.md
docs/DEPLOYMENT.md
docs/FRONTEND.md
docs/MOBILE.md
docs/BACKEND.md
docs/PRIVACY.md
docs/QUALITY.md
docs/RELEASES.md
docs/RELIABILITY.md
docs/SECURITY.md
docs/TESTING.md
docs/design-docs/index.md
docs/design-docs/core-beliefs.md
docs/design-docs/platform-decisions.md
docs/exec-plans/active/README.md
docs/exec-plans/completed/README.md
docs/exec-plans/tech-debt-tracker.md
docs/generated/dependency-inventory.md
docs/generated/env-contract.md
docs/generated/package-boundaries.md
docs/generated/parity-report.md
docs/generated/route-map.md
docs/generated/schema-summary.md
docs/product-specs/index.md
docs/product-specs/seed-app.md
docs/references/README.md

scripts/doctor
scripts/start
scripts/status
scripts/verify

tools/cli/package.json
tools/cli/tsconfig.json
tools/cli/src/checks/docs-structure.ts
tools/cli/src/checks/forbidden-files.ts
tools/cli/src/checks/tooling.ts
tools/cli/src/commands/doctor.ts
tools/cli/src/commands/status.ts
tools/cli/src/commands/verify.ts
tools/cli/src/lib/check-result.ts
tools/cli/src/lib/file-system.ts
tools/cli/src/lib/format.ts
tools/cli/src/main.ts
tools/cli/src/checks/docs-structure.test.ts
tools/cli/src/checks/forbidden-files.test.ts
tools/cli/vitest.config.ts
```

## Task 1: Root Toolchain Metadata

**Files:**

- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `turbo.json`
- Create: `.mise.toml`
- Create: `.npmrc`
- Create: `.editorconfig`
- Create: `.gitignore`
- Create: `.prettierrc.json`
- Create: `.prettierignore`

- [ ] **Step 1: Create `package.json`**

Create `package.json` with this exact content:

```json
{
  "name": "agent-first-web-mobile-starter",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "packageManager": "pnpm@11.6.0",
  "engines": {
    "node": "24.16.0",
    "pnpm": "11.6.0"
  },
  "scripts": {
    "doctor": "tsx tools/cli/src/main.ts doctor",
    "format": "prettier --check .",
    "format:write": "prettier --write .",
    "lint": "eslint .",
    "start": "./scripts/start",
    "status": "tsx tools/cli/src/main.ts status",
    "test": "vitest run",
    "typecheck": "tsc -b",
    "verify": "tsx tools/cli/src/main.ts verify"
  },
  "devDependencies": {
    "@eslint/js": "10.0.1",
    "@types/node": "25.9.3",
    "dependency-cruiser": "17.4.3",
    "eslint": "10.4.1",
    "eslint-import-resolver-typescript": "4.4.5",
    "eslint-plugin-import-x": "4.16.2",
    "prettier": "3.8.4",
    "tsx": "4.22.4",
    "turbo": "2.9.18",
    "typescript": "6.0.3",
    "typescript-eslint": "8.61.0",
    "vitest": "4.1.8"
  },
  "pnpm": {
    "onlyBuiltDependencies": []
  }
}
```

- [ ] **Step 2: Create workspace and task runner files**

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "packages/*"
  - "tools/*"
```

Create `turbo.json`:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", "build/**", ".turbo/**"]
    },
    "lint": {
      "dependsOn": ["^lint"]
    },
    "test": {
      "dependsOn": ["^test"]
    },
    "typecheck": {
      "dependsOn": ["^typecheck"]
    },
    "verify": {
      "dependsOn": ["^verify"]
    }
  }
}
```

Create `.mise.toml`:

```toml
[tools]
node = "24.16.0"
pnpm = "11.6.0"
```

- [ ] **Step 3: Create install and editor policy files**

Create `.npmrc`:

```ini
engine-strict=true
auto-install-peers=false
strict-peer-dependencies=true
```

Create `.editorconfig`:

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space
indent_size = 2

[*.md]
trim_trailing_whitespace = false
```

Create `.gitignore`:

```gitignore
.DS_Store
.env
.env.*
!.env.example
!**/.env.example
.local/
.turbo/
coverage/
dist/
build/
node_modules/
playwright-report/
test-results/
apps/mobile/ios/
apps/mobile/android/
```

Create `.prettierrc.json`:

```json
{
  "printWidth": 100,
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all"
}
```

Create `.prettierignore`:

```gitignore
node_modules
.local
.turbo
coverage
dist
build
playwright-report
test-results
apps/mobile/ios
apps/mobile/android
```

- [ ] **Step 4: Install dependencies and generate the lockfile**

Run:

```bash
corepack enable
pnpm install
```

Expected:

```txt
pnpm-lock.yaml is created
install completes without peer dependency auto-installing
```

- [ ] **Step 5: Commit root toolchain metadata**

Run:

```bash
git add package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json .mise.toml .npmrc .editorconfig .gitignore .prettierrc.json .prettierignore
git commit -m "chore: add root toolchain metadata"
```

## Task 2: Strict TypeScript and Lint Configuration

**Files:**

- Create: `tsconfig.json`
- Create: `tsconfig.base.json`
- Create: `tsconfig.node.json`
- Create: `eslint.config.mjs`

- [ ] **Step 1: Create strict TypeScript configs**

Create `tsconfig.json`:

```json
{
  "files": []
}
```

Create `tsconfig.base.json`:

```json
{
  "compilerOptions": {
    "allowJs": false,
    "declaration": true,
    "declarationMap": true,
    "esModuleInterop": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true,
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "noFallthroughCasesInSwitch": true,
    "noImplicitOverride": true,
    "noImplicitReturns": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUncheckedIndexedAccess": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "strict": true,
    "target": "ES2024",
    "useUnknownInCatchVariables": true,
    "verbatimModuleSyntax": true
  }
}
```

Create `tsconfig.node.json`:

```json
{
  "extends": "./tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ES2024"],
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "types": ["node"]
  }
}
```

- [ ] **Step 2: Create ESLint flat config**

Create `eslint.config.mjs`:

```js
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      ".local/**",
      ".turbo/**",
      "coverage/**",
      "dist/**",
      "build/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "apps/mobile/ios/**",
      "apps/mobile/android/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/strict-boolean-expressions": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
    },
  },
  {
    files: ["tools/cli/src/**/*.ts"],
    rules: {
      "no-console": "off",
    },
  },
);
```

- [ ] **Step 3: Run TypeScript and ESLint before code exists**

Run:

```bash
pnpm typecheck
pnpm lint
```

Expected:

```txt
typecheck passes with no project references
lint passes
```

- [ ] **Step 4: Commit strict TS and lint config**

Run:

```bash
git add tsconfig.json tsconfig.base.json tsconfig.node.json eslint.config.mjs
git commit -m "chore: add strict typescript and lint config"
```

## Task 3: Typed CLI Skeleton

**Files:**

- Create: `tools/cli/package.json`
- Create: `tools/cli/tsconfig.json`
- Modify: `tsconfig.json`
- Create: `tools/cli/src/lib/check-result.ts`
- Create: `tools/cli/src/lib/file-system.ts`
- Create: `tools/cli/src/lib/format.ts`
- Create: `tools/cli/src/main.ts`
- Create: `tools/cli/src/commands/doctor.ts`
- Create: `tools/cli/src/commands/status.ts`
- Create: `tools/cli/src/commands/verify.ts`

- [ ] **Step 1: Create the CLI package manifest and tsconfig**

Update `tsconfig.json`:

```json
{
  "files": [],
  "references": [{ "path": "./tools/cli" }]
}
```

Create `tools/cli/package.json`:

```json
{
  "name": "@starter/cli",
  "version": "0.0.0",
  "private": true,
  "license": "Apache-2.0",
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -b"
  }
}
```

Create `tools/cli/tsconfig.json`:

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

- [ ] **Step 2: Create shared CLI result types**

Create `tools/cli/src/lib/check-result.ts`:

```ts
export type CheckSeverity = "info" | "warning" | "error";

export type CheckResult = {
  readonly name: string;
  readonly severity: CheckSeverity;
  readonly ok: boolean;
  readonly message: string;
};

export type CommandResult = {
  readonly ok: boolean;
  readonly title: string;
  readonly checks: readonly CheckResult[];
};

export function passingCheck(name: string, message: string): CheckResult {
  return { name, severity: "info", ok: true, message };
}

export function failingCheck(name: string, message: string): CheckResult {
  return { name, severity: "error", ok: false, message };
}
```

Create `tools/cli/src/lib/file-system.ts`:

```ts
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export function pathExists(root: string, relativePath: string): boolean {
  return existsSync(join(root, relativePath));
}

export function listFiles(root: string): readonly string[] {
  const ignoredDirectoryNames = new Set([
    ".git",
    ".local",
    ".turbo",
    "build",
    "coverage",
    "dist",
    "node_modules",
    "playwright-report",
    "test-results",
  ]);

  const results: string[] = [];

  function visit(directory: string): void {
    for (const entry of readdirSync(directory)) {
      if (ignoredDirectoryNames.has(entry)) {
        continue;
      }

      const absolutePath = join(directory, entry);
      const stats = statSync(absolutePath);

      if (stats.isDirectory()) {
        visit(absolutePath);
        continue;
      }

      if (stats.isFile()) {
        results.push(relative(root, absolutePath));
      }
    }
  }

  visit(root);
  return results.sort();
}
```

Create `tools/cli/src/lib/format.ts`:

```ts
import type { CheckResult, CommandResult } from "./check-result.js";

export type OutputMode = "human" | "json";

export function parseOutputMode(args: readonly string[]): OutputMode {
  return args.includes("--json") ? "json" : "human";
}

export function printCommandResult(result: CommandResult, outputMode: OutputMode): void {
  if (outputMode === "json") {
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  console.log(`\n${result.title}`);
  console.log("=".repeat(result.title.length));

  for (const check of result.checks) {
    console.log(`${formatIcon(check)} ${check.name}: ${check.message}`);
  }

  console.log("");
  console.log(result.ok ? "Result: pass" : "Result: fail");
}

function formatIcon(check: CheckResult): string {
  if (check.ok) {
    return "PASS";
  }

  if (check.severity === "warning") {
    return "WARN";
  }

  return "FAIL";
}
```

- [ ] **Step 3: Create command implementations**

Create `tools/cli/src/commands/doctor.ts`:

```ts
import { spawnSync } from "node:child_process";
import { passingCheck, failingCheck, type CommandResult } from "../lib/check-result.js";

const requiredTools = ["git", "node", "pnpm"];
const optionalTools = ["brew", "mise", "gitleaks", "maestro", "vercel", "eas"];

export function runDoctor(): CommandResult {
  const checks = [
    ...requiredTools.map((tool) => checkTool(tool, true)),
    ...optionalTools.map((tool) => checkTool(tool, false)),
  ];

  return {
    title: "Doctor",
    ok: checks.filter((check) => check.severity === "error").every((check) => check.ok),
    checks,
  };
}

function checkTool(tool: string, required: boolean) {
  const result = spawnSync(tool, ["--version"], { encoding: "utf8" });

  if (result.status === 0) {
    return passingCheck(`tool:${tool}`, `${tool} is available`);
  }

  if (required) {
    return failingCheck(`tool:${tool}`, `${tool} is required and was not found on PATH`);
  }

  return {
    name: `tool:${tool}`,
    severity: "warning" as const,
    ok: true,
    message: `${tool} is optional in phase 1 and was not found on PATH`,
  };
}
```

Create `tools/cli/src/commands/status.ts`:

```ts
import { passingCheck, type CommandResult } from "../lib/check-result.js";

export function runStatus(): CommandResult {
  return {
    title: "Local Status",
    ok: true,
    checks: [
      passingCheck("repo", "phase 1 repository skeleton is available"),
      passingCheck("services", "no long-running local services are managed in phase 1"),
    ],
  };
}
```

Create `tools/cli/src/commands/verify.ts`:

```ts
import { passingCheck, type CommandResult } from "../lib/check-result.js";

export function runVerify(_root: string): CommandResult {
  return {
    title: "Verification",
    ok: true,
    checks: [passingCheck("cli-skeleton", "verification command is wired")],
  };
}
```

- [ ] **Step 4: Create the command dispatcher**

Create `tools/cli/src/main.ts`:

```ts
import { cwd, exit } from "node:process";
import { runDoctor } from "./commands/doctor.js";
import { runStatus } from "./commands/status.js";
import { runVerify } from "./commands/verify.js";
import { parseOutputMode, printCommandResult } from "./lib/format.js";

const [, , commandName, ...args] = process.argv;
const outputMode = parseOutputMode(args);

switch (commandName) {
  case "doctor": {
    const result = runDoctor();
    printCommandResult(result, outputMode);
    exit(result.ok ? 0 : 1);
  }

  case "status": {
    const result = runStatus();
    printCommandResult(result, outputMode);
    exit(result.ok ? 0 : 1);
  }

  case "verify": {
    const result = runVerify(cwd());
    printCommandResult(result, outputMode);
    exit(result.ok ? 0 : 1);
  }

  default: {
    console.error(`Unknown command: ${commandName ?? "<missing>"}`);
    console.error("Available commands: doctor, status, verify");
    exit(2);
  }
}
```

- [ ] **Step 5: Run TypeScript and capture the expected current failure**

Run:

```bash
pnpm typecheck
```

Expected:

```txt
PASS
```

- [ ] **Step 6: Commit CLI skeleton**

Run:

```bash
git add tools/cli package.json tsconfig.json
git commit -m "chore: add typed cli skeleton"
```

## Task 4: Verification Checks and Tests

**Files:**

- Create: `tools/cli/src/checks/docs-structure.ts`
- Create: `tools/cli/src/checks/forbidden-files.ts`
- Create: `tools/cli/src/checks/tooling.ts`
- Create: `tools/cli/vitest.config.ts`
- Create: `tools/cli/src/checks/docs-structure.test.ts`
- Create: `tools/cli/src/checks/forbidden-files.test.ts`

- [ ] **Step 1: Add docs structure check**

Create `tools/cli/src/checks/docs-structure.ts`:

```ts
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

const requiredPaths = [
  "README.md",
  "AGENTS.md",
  "ARCHITECTURE.md",
  "docs/CONFIGURATION.md",
  "docs/DEPENDENCIES.md",
  "docs/DEPLOYMENT.md",
  "docs/FRONTEND.md",
  "docs/MOBILE.md",
  "docs/BACKEND.md",
  "docs/PRIVACY.md",
  "docs/QUALITY.md",
  "docs/RELEASES.md",
  "docs/RELIABILITY.md",
  "docs/SECURITY.md",
  "docs/TESTING.md",
  "docs/design-docs/index.md",
  "docs/exec-plans/active/README.md",
  "docs/exec-plans/completed/README.md",
  "docs/exec-plans/tech-debt-tracker.md",
  "docs/generated/env-contract.md",
  "docs/product-specs/index.md",
  "docs/references/README.md",
];

export function checkDocsStructure(root: string): readonly CheckResult[] {
  return requiredPaths.map((relativePath) => {
    if (pathExists(root, relativePath)) {
      return passingCheck(`required:${relativePath}`, "exists");
    }

    return failingCheck(`required:${relativePath}`, "missing required documentation artifact");
  });
}
```

- [ ] **Step 2: Add forbidden file check**

Create `tools/cli/src/checks/forbidden-files.ts`:

```ts
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";

const forbiddenEnvFilePattern = /(^|\/)\.env\.(staging|production)$/u;
const forbiddenLocalGeneratedPattern = /^docs\/generated\/provisioning-state\.md$/u;
const forbiddenSourceJsPattern = /^(apps|packages|tools|convex)\/.*\.(js|jsx)$/u;

export function checkForbiddenFiles(root: string): readonly CheckResult[] {
  const files = listFiles(root);
  const forbiddenFiles = files.filter((file) => {
    return (
      forbiddenEnvFilePattern.test(file) ||
      forbiddenLocalGeneratedPattern.test(file) ||
      forbiddenSourceJsPattern.test(file)
    );
  });

  if (forbiddenFiles.length === 0) {
    return [passingCheck("forbidden-files", "no forbidden files found")];
  }

  return forbiddenFiles.map((file) =>
    failingCheck("forbidden-files", `${file} must not be committed`),
  );
}
```

Create `tools/cli/src/checks/tooling.ts`:

```ts
export const supportedAppEnvironments = ["local", "test", "staging", "production"] as const;

export type SupportedAppEnvironment = (typeof supportedAppEnvironments)[number];
```

- [ ] **Step 3: Wire verification to the real checks**

Replace `tools/cli/src/commands/verify.ts` with:

```ts
import { checkDocsStructure } from "../checks/docs-structure.js";
import { checkForbiddenFiles } from "../checks/forbidden-files.js";
import { type CommandResult } from "../lib/check-result.js";

export function runVerify(root: string): CommandResult {
  const checks = [...checkDocsStructure(root), ...checkForbiddenFiles(root)];

  return {
    title: "Verification",
    ok: checks.every((check) => check.ok),
    checks,
  };
}
```

- [ ] **Step 4: Add Vitest config**

Create `tools/cli/vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
```

- [ ] **Step 5: Add tests for checks**

Create `tools/cli/src/checks/docs-structure.test.ts`:

```ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkDocsStructure } from "./docs-structure.js";

describe("checkDocsStructure", () => {
  it("reports missing docs in an empty repo", () => {
    const root = join(tmpdir(), `starter-docs-empty-${randomUUID()}`);
    mkdirSync(root, { recursive: true });

    const results = checkDocsStructure(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("passes when all required docs exist", () => {
    const root = join(tmpdir(), `starter-docs-present-${randomUUID()}`);
    const requiredFiles = [
      "README.md",
      "AGENTS.md",
      "ARCHITECTURE.md",
      "docs/CONFIGURATION.md",
      "docs/DEPENDENCIES.md",
      "docs/DEPLOYMENT.md",
      "docs/FRONTEND.md",
      "docs/MOBILE.md",
      "docs/BACKEND.md",
      "docs/PRIVACY.md",
      "docs/QUALITY.md",
      "docs/RELEASES.md",
      "docs/RELIABILITY.md",
      "docs/SECURITY.md",
      "docs/TESTING.md",
      "docs/design-docs/index.md",
      "docs/exec-plans/active/README.md",
      "docs/exec-plans/completed/README.md",
      "docs/exec-plans/tech-debt-tracker.md",
      "docs/generated/env-contract.md",
      "docs/product-specs/index.md",
      "docs/references/README.md",
    ];

    for (const file of requiredFiles) {
      const absolutePath = join(root, file);
      mkdirSync(dirname(absolutePath), { recursive: true });
      writeFileSync(absolutePath, "# Test\n", "utf8");
    }

    const results = checkDocsStructure(root);

    expect(results.every((result) => result.ok)).toBe(true);
  });
});
```

Create `tools/cli/src/checks/forbidden-files.test.ts`:

```ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkForbiddenFiles } from "./forbidden-files.js";

describe("checkForbiddenFiles", () => {
  it("fails real production env files", () => {
    const root = join(tmpdir(), `starter-forbidden-env-${randomUUID()}`);
    mkdirSync(root, { recursive: true });
    writeFileSync(join(root, ".env.production"), "SECRET=value\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });

  it("fails committed real provisioning state", () => {
    const root = join(tmpdir(), `starter-forbidden-generated-${randomUUID()}`);
    mkdirSync(join(root, "docs/generated"), { recursive: true });
    writeFileSync(join(root, "docs/generated/provisioning-state.md"), "# Real state\n", "utf8");

    const results = checkForbiddenFiles(root);

    expect(results.some((result) => !result.ok)).toBe(true);
  });
});
```

- [ ] **Step 6: Run tests, typecheck, and lint**

Run:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

Expected:

```txt
tests pass
typecheck passes
lint passes
```

- [ ] **Step 7: Commit verification checks**

Run:

```bash
git add tools/cli
git commit -m "test: add initial verification checks"
```

## Task 5: Shell Shims

**Files:**

- Create: `scripts/doctor`
- Create: `scripts/status`
- Create: `scripts/verify`
- Create: `scripts/start`

- [ ] **Step 1: Create shell shims**

Create `scripts/doctor`:

```bash
#!/usr/bin/env bash
set -euo pipefail

exec pnpm exec tsx tools/cli/src/main.ts doctor "$@"
```

Create `scripts/status`:

```bash
#!/usr/bin/env bash
set -euo pipefail

exec pnpm exec tsx tools/cli/src/main.ts status "$@"
```

Create `scripts/verify`:

```bash
#!/usr/bin/env bash
set -euo pipefail

pnpm exec tsx tools/cli/src/main.ts verify "$@"
pnpm format
pnpm lint
pnpm typecheck
pnpm test
```

Create `scripts/start`:

```bash
#!/usr/bin/env bash
set -euo pipefail

./scripts/doctor

cat <<'MESSAGE'

Phase 1 start check passed.

The web app, mobile app, Convex backend, telemetry collector, and trace viewer are created in later implementation phases. This command currently verifies that the repository control plane is ready.
MESSAGE
```

- [ ] **Step 2: Make shims executable**

Run:

```bash
chmod +x scripts/doctor scripts/status scripts/verify scripts/start
```

- [ ] **Step 3: Run shims**

Run:

```bash
./scripts/doctor
./scripts/status
./scripts/start
```

Expected:

```txt
doctor exits 0 when required tools are present
status exits 0
start runs doctor and prints the phase 1 start check message
```

- [ ] **Step 4: Commit shell shims**

Run:

```bash
git add scripts
git commit -m "chore: add script shims"
```

## Task 6: Documentation Foundation

**Files:**

- Create: `README.md`
- Create: `AGENTS.md`
- Create: `ARCHITECTURE.md`
- Create: `docs/CONFIGURATION.md`
- Create: `docs/DEPENDENCIES.md`
- Create: `docs/DEPLOYMENT.md`
- Create: `docs/FRONTEND.md`
- Create: `docs/MOBILE.md`
- Create: `docs/BACKEND.md`
- Create: `docs/PRIVACY.md`
- Create: `docs/QUALITY.md`
- Create: `docs/RELEASES.md`
- Create: `docs/RELIABILITY.md`
- Create: `docs/SECURITY.md`
- Create: `docs/TESTING.md`
- Create: `docs/design-docs/index.md`
- Create: `docs/design-docs/core-beliefs.md`
- Create: `docs/design-docs/platform-decisions.md`
- Create: `docs/exec-plans/active/README.md`
- Create: `docs/exec-plans/completed/README.md`
- Create: `docs/exec-plans/tech-debt-tracker.md`
- Create: `docs/product-specs/index.md`
- Create: `docs/product-specs/seed-app.md`
- Create: `docs/references/README.md`

- [ ] **Step 1: Create root docs**

Create `README.md`:

````markdown
# Agent-First Web and Mobile Starter

Public, local-first starter template for building typed web and mobile products with Convex, Clerk, React, and Expo.

## Quickstart

```bash
./scripts/start
```
````

The first milestone verifies the repository control plane. Later milestones add the web app, mobile app, Convex backend, deterministic auth, and local telemetry tooling.

## Core Stack

- Node LTS, pnpm, Turborepo, mise
- TypeScript with strict compiler settings
- Convex backend
- Clerk auth
- Vite React web app
- Expo mobile app with development builds
- In-house shared tokens and UI contracts

## Commands

```bash
./scripts/doctor
./scripts/status
./scripts/verify
./scripts/start
```

## Documentation

- `AGENTS.md` is the agent entrypoint.
- `ARCHITECTURE.md` maps system boundaries.
- `docs/` is the source of truth for standards and operations.

## License

Apache-2.0

````

Create `AGENTS.md`:

```markdown
# AGENTS.md

This repository is an agent-first starter template. Read this file first, then open the linked docs needed for the active task.

## Operating Rules

- Keep `README.md` short and human-facing.
- Treat `docs/` as the source of truth.
- Do not add app code before the guardrails for the relevant layer exist.
- Use strict TypeScript and named exports.
- Do not introduce JavaScript or JSX source files.
- Do not access raw env values outside env boundary modules.
- Do not commit real env files, local generated state, traces, logs, screenshots, or machine-specific provisioning data.

## Commands

```bash
./scripts/doctor
./scripts/status
./scripts/verify
./scripts/start
````

## Where To Look

- Architecture: `ARCHITECTURE.md`
- Configuration: `docs/CONFIGURATION.md`
- Testing: `docs/TESTING.md`
- Backend: `docs/BACKEND.md`
- Frontend: `docs/FRONTEND.md`
- Mobile: `docs/MOBILE.md`
- Security: `docs/SECURITY.md`
- Privacy: `docs/PRIVACY.md`
- Dependencies: `docs/DEPENDENCIES.md`
- Active plans: `docs/exec-plans/active/`

## Completion Checklist

- Run `./scripts/verify`.
- Update docs when behavior or boundaries change.
- Keep generated docs template-safe.
- Commit focused changes.

````

Create `ARCHITECTURE.md`:

```markdown
# Architecture

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

## Purpose

This repository is a public, local-first, agent-first starter template for web and mobile products.

## Planned Boundaries

```txt
apps/web          Vite React web app
apps/mobile       Expo mobile app
apps/trace-viewer local trace viewer
convex/           canonical backend
packages/core     pure TypeScript primitives
packages/domain   product/domain schemas and logic
packages/env      typed configuration access
packages/tokens   design tokens
packages/ui-*     platform UI implementations
tools/cli         repository command control plane
````

## Current Phase

Phase 1 creates repository tooling, docs, and verification. Product runtime code is added in later phases.

````

- [ ] **Step 2: Create standards docs**

Create each listed doc with the following format, replacing the title and focus line exactly as listed.

For `docs/CONFIGURATION.md`:

```markdown
# Configuration

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

All configuration must be explicitly typed and validated. Raw env access is restricted to env boundary modules.
````

For `docs/DEPENDENCIES.md`:

```markdown
# Dependencies

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Runtime dependencies require written justification. Dependency versions are pinned and updated through reviewed changes.
```

For `docs/DEPLOYMENT.md`:

```markdown
# Deployment

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

`main` maps to staging and `prod` maps to production. Public v0 is local-first.
```

For `docs/FRONTEND.md`:

```markdown
# Frontend

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

The planned web app uses Vite, React, TanStack Router, Clerk, Convex, and in-house UI primitives.
```

For `docs/MOBILE.md`:

```markdown
# Mobile

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

The planned mobile app uses Expo development builds, Expo Router, Clerk, Convex, and Expo-first native packages.
```

For `docs/BACKEND.md`:

```markdown
# Backend

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Convex is the canonical backend for schema, queries, mutations, authorization checks, and live updates.
```

For `docs/PRIVACY.md`:

```markdown
# Privacy

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Privacy guidance is engineering-focused. Telemetry must use typed event builders and explicit redaction rules.
```

For `docs/QUALITY.md`:

```markdown
# Quality

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Quality is enforced through strict TypeScript, linting, tests, boundary checks, docs checks, and verification scripts.
```

For `docs/RELEASES.md`:

```markdown
# Releases

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Release flow is feature branch to `main`, then validated `main` to `prod`.
```

For `docs/RELIABILITY.md`:

```markdown
# Reliability

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Reliability depends on typed config, deterministic local setup, explicit environments, and trace-first debugging.
```

For `docs/SECURITY.md`:

```markdown
# Security

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Security controls include secret scanning, typed env validation, supply-chain checks, auth boundary tests, and telemetry redaction.

## Lightweight Threat Model

- Assets: source code, secrets, auth identities, user data, deployment config, telemetry.
- Trust boundaries: local machine, CI, provider secret stores, Convex, Clerk, Vercel, EAS.
- Controls: no real env files in git, pinned dependencies, gitleaks, strict config validation, dev-only boundary checks.
```

For `docs/TESTING.md`:

```markdown
# Testing

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

Testing is layered. Phase 1 verifies repository tooling and documentation checks. Later phases add package, Convex, web, mobile, E2E, and telemetry assertions.
```

- [ ] **Step 3: Create index and planning docs**

Create `docs/design-docs/index.md`:

```markdown
# Design Docs

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

- `core-beliefs.md`
- `platform-decisions.md`
```

Create `docs/design-docs/core-beliefs.md`:

```markdown
# Core Beliefs

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

- Optimize for coding agents.
- Make the correct path mechanically enforced.
- Keep local setup excellent before cloud provisioning grows.
- Use traces and journeys as the unit of observability.
```

Create `docs/design-docs/platform-decisions.md`:

```markdown
# Platform Decisions

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

- Web and mobile are first-class.
- Desktop is out of scope for v0.
- macOS is the first bootstrap target.
- Linux support remains a design constraint.
```

Create `docs/product-specs/index.md`:

```markdown
# Product Specs

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

- `seed-app.md`
```

Create `docs/product-specs/seed-app.md`:

```markdown
# Seed App

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

The seed app will demonstrate a lean `projects` vertical slice with ownership, validation, live Convex updates, web/mobile parity, and tests.
```

Create `docs/exec-plans/active/README.md`:

```markdown
# Active Execution Plans

Active execution plans live here while they are being implemented.
```

Create `docs/exec-plans/completed/README.md`:

```markdown
# Completed Execution Plans

Completed execution plans move here with implementation notes.
```

Create `docs/exec-plans/tech-debt-tracker.md`:

```markdown
# Tech Debt Tracker

Status: Phase 1 skeleton
Last reviewed: 2026-06-12

No tracked debt in the phase 1 skeleton.
```

Create `docs/references/README.md`:

```markdown
# References

Vendor and tool references live here when a task needs durable local notes.
```

- [ ] **Step 4: Commit documentation foundation**

Run:

```bash
git add README.md AGENTS.md ARCHITECTURE.md docs
git commit -m "docs: add repository knowledge foundation"
```

## Task 7: Template-Safe Generated Docs

**Files:**

- Create: `docs/generated/dependency-inventory.md`
- Create: `docs/generated/env-contract.md`
- Create: `docs/generated/package-boundaries.md`
- Create: `docs/generated/parity-report.md`
- Create: `docs/generated/route-map.md`
- Create: `docs/generated/schema-summary.md`

- [ ] **Step 1: Create generated docs with provenance**

Create `docs/generated/env-contract.md`:

```markdown
# Env Contract

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 has no runtime env schema. Future phases generate this file from `@starter/env`.
```

Create `docs/generated/package-boundaries.md`:

```markdown
# Package Boundaries

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 defines the `tools/cli` package only. Future phases generate this file from workspace and dependency-cruiser output.
```

Create `docs/generated/dependency-inventory.md`:

```markdown
# Dependency Inventory

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 root dev dependencies are declared in `package.json`.
```

Create `docs/generated/parity-report.md`:

```markdown
# Web/Mobile Parity Report

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 has no web or mobile app. Parity checks begin after both app shells exist.
```

Create `docs/generated/route-map.md`:

```markdown
# Route Map

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 has no runtime routes. Future phases generate this file from the shared route manifest.
```

Create `docs/generated/schema-summary.md`:

```markdown
# Schema Summary

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

Phase 1 has no Convex schema. Future phases generate this file from `convex/schema.ts`.
```

- [ ] **Step 2: Run verification**

Run:

```bash
./scripts/verify
```

Expected:

```txt
PASS for docs structure
PASS for forbidden files
PASS for format
PASS for lint
PASS for typecheck
PASS for tests
```

- [ ] **Step 3: Commit generated docs**

Run:

```bash
git add docs/generated
git commit -m "docs: add template-safe generated docs"
```

## Task 8: GitHub Actions and Dependabot

**Files:**

- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/public-release.yml`
- Create: `.github/dependabot.yml`

- [ ] **Step 1: Create CI workflow**

Create `.github/workflows/ci.yml`:

```yaml
name: ci

on:
  pull_request:
    branches: ["main", "prod"]
  push:
    branches: ["main", "prod"]

jobs:
  verify:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v5
      - uses: jdx/mise-action@v3
      - run: corepack enable
      - run: pnpm install --frozen-lockfile
      - run: ./scripts/verify
```

Create `.github/workflows/public-release.yml`:

```yaml
name: public-release

on:
  workflow_dispatch:
  push:
    branches: ["prod"]

jobs:
  public-release:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      - uses: jdx/mise-action@v3
      - run: corepack enable
      - run: pnpm install --frozen-lockfile
      - run: ./scripts/verify --public-release
```

- [ ] **Step 2: Create Dependabot config**

Create `.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    groups:
      tooling:
        patterns:
          - "typescript"
          - "tsx"
          - "turbo"
          - "vitest"
          - "eslint"
          - "@eslint/*"
          - "typescript-eslint"
          - "prettier"
          - "dependency-cruiser"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

- [ ] **Step 3: Run verification**

Run:

```bash
./scripts/verify
```

Expected:

```txt
verification passes locally
```

- [ ] **Step 4: Commit CI and dependency automation**

Run:

```bash
git add .github
git commit -m "ci: add initial verification workflows"
```

## Task 9: Apache License

**Files:**

- Create: `LICENSE`

- [ ] **Step 1: Create Apache-2.0 license**

Create `LICENSE` using the standard Apache License 2.0 text from <https://www.apache.org/licenses/LICENSE-2.0.txt>.

The first lines must be:

```txt
Apache License
Version 2.0, January 2004
http://www.apache.org/licenses/
```

- [ ] **Step 2: Verify license reference**

Run:

```bash
test -f LICENSE
grep -q "Apache License" LICENSE
grep -q "Version 2.0" LICENSE
```

Expected:

```txt
all commands exit 0
```

- [ ] **Step 3: Commit license**

Run:

```bash
git add LICENSE package.json README.md
git commit -m "docs: add apache license"
```

## Task 10: Final Phase 1 Verification

**Files:**

- Modify: none unless verification exposes a concrete defect

- [ ] **Step 1: Run the full phase 1 gate**

Run:

```bash
./scripts/verify
```

Expected:

```txt
all checks pass
```

- [ ] **Step 2: Run JSON output checks**

Run:

```bash
./scripts/doctor --json
./scripts/status --json
pnpm exec tsx tools/cli/src/main.ts verify --json
```

Expected:

```txt
each command prints valid JSON with ok, title, and checks fields
```

- [ ] **Step 3: Confirm no forbidden real state exists**

Run:

```bash
test ! -f docs/generated/provisioning-state.md
test ! -f .env.staging
test ! -f .env.production
```

Expected:

```txt
all commands exit 0
```

- [ ] **Step 4: Commit verification fixes if any were required**

If Step 1, Step 2, or Step 3 required file changes, run:

```bash
git add .
git commit -m "chore: stabilize phase 1 verification"
```

If no file changes were required, do not create an empty commit.

## Completion Criteria

Phase 1 is complete when:

- `./scripts/verify` exits 0.
- `pnpm typecheck` exits 0.
- `pnpm lint` exits 0.
- `pnpm test` exits 0.
- Required documentation files exist.
- Template-safe generated docs exist.
- Real provisioning state is not committed.
- CI workflow files exist.
- Apache-2.0 license exists.
- All Phase 1 changes are committed.
