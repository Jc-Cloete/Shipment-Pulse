import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as ts from "typescript";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";

const blockedTelemetryAttributeNames = new Set([
  "authorization",
  "clerk",
  "cookie",
  "password",
  "secret",
  "set-cookie",
  "token",
]);
const disallowedTelemetryImportFragments = [
  "@opentelemetry",
  "@sentry",
  "amplitude-js",
  "bugsnag",
  "datadog",
  "logrocket",
  "mixpanel-browser",
  "newrelic",
  "posthog",
] as const;

export function checkTelemetryPolicy(root: string): readonly CheckResult[] {
  const files = listFiles(root).filter(isTypeScriptSourceFile);
  const productionFiles = files.filter(isProductionAppOrBackendFile);
  const telemetryFixtureFiles = files.filter(isTelemetryFixtureFile);
  const consoleLogViolations = productionFiles.filter((file) =>
    containsSourcePattern(root, file, isConsoleLogCall),
  );
  const vendorImportViolations = productionFiles.filter((file) =>
    containsSourcePattern(root, file, isDisallowedTelemetryImport),
  );
  const arbitraryCallViolations = productionFiles.filter((file) =>
    containsSourcePattern(root, file, isArbitraryTelemetryCall),
  );
  const blockedFixtureViolations = telemetryFixtureFiles.filter((file) =>
    containsSourcePattern(root, file, isBlockedTelemetryAttributeProperty),
  );
  const configViolations = explicitCollectorConfigExists(root)
    ? []
    : ["apps/web/src/config/env.ts and apps/mobile/src/config/mobile-env.ts"];
  const violations = [
    ...consoleLogViolations.map((file) =>
      failingCheck("telemetry-policy", `${file} contains console.log in app/backend code`),
    ),
    ...vendorImportViolations.map((file) =>
      failingCheck("telemetry-policy", `${file} imports a direct telemetry vendor SDK`),
    ),
    ...arbitraryCallViolations.map((file) =>
      failingCheck("telemetry-policy", `${file} uses arbitrary positional telemetry calls`),
    ),
    ...blockedFixtureViolations.map((file) =>
      failingCheck("telemetry-policy", `${file} uses blocked telemetry attribute fixture names`),
    ),
    ...configViolations.map((file) =>
      failingCheck(
        "telemetry-policy",
        `${file} must require an explicit collector URL outside local/test`,
      ),
    ),
  ];

  if (violations.length > 0) {
    return violations;
  }

  return [
    passingCheck(
      "telemetry-policy",
      "telemetry uses typed adapters, safe attributes, explicit config, and no vendor SDK imports",
    ),
  ];
}

function isTypeScriptSourceFile(file: string): boolean {
  return (file.endsWith(".ts") || file.endsWith(".tsx")) && !file.endsWith(".d.ts");
}

function isProductionAppOrBackendFile(file: string): boolean {
  if (
    file.endsWith(".test.ts") ||
    file.endsWith(".test.tsx") ||
    file.includes("/test/") ||
    file.startsWith("convex/_generated/")
  ) {
    return false;
  }

  return (
    file.startsWith("apps/web/src/") ||
    file.startsWith("apps/mobile/src/") ||
    file.startsWith("convex/")
  );
}

function isTelemetryFixtureFile(file: string): boolean {
  if (file === "packages/telemetry/src/redaction.test.ts") {
    return false;
  }

  if (file === "tools/telemetry-collector/src/app.test.ts") {
    return false;
  }

  return (
    file.startsWith("packages/telemetry/") &&
    (file.endsWith(".test.ts") || file.includes("fixtures"))
  );
}

function containsSourcePattern(
  root: string,
  file: string,
  predicate: (node: ts.Node) => boolean,
): boolean {
  const sourceFile = ts.createSourceFile(
    file,
    readFileSync(join(root, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  let found = false;

  function visit(node: ts.Node): void {
    if (found) {
      return;
    }

    if (predicate(node)) {
      found = true;
      return;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return found;
}

function isConsoleLogCall(node: ts.Node): boolean {
  return (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    ts.isIdentifier(node.expression.expression) &&
    node.expression.expression.text === "console" &&
    node.expression.name.text === "log"
  );
}

function isDisallowedTelemetryImport(node: ts.Node): boolean {
  if (!ts.isImportDeclaration(node)) {
    return false;
  }

  const moduleSpecifier = node.moduleSpecifier;

  if (!ts.isStringLiteral(moduleSpecifier)) {
    return false;
  }

  return disallowedTelemetryImportFragments.some((fragment) =>
    moduleSpecifier.text.includes(fragment),
  );
}

function isArbitraryTelemetryCall(node: ts.Node): boolean {
  if (!ts.isCallExpression(node) || !isTelemetryCallExpression(node.expression)) {
    return false;
  }

  const firstArgument = node.arguments[0];
  return (
    node.arguments.length > 1 || (firstArgument !== undefined && ts.isStringLiteral(firstArgument))
  );
}

function isTelemetryCallExpression(expression: ts.Expression): boolean {
  if (ts.isIdentifier(expression)) {
    return expression.text === "recordEvent" || expression.text === "createEvent";
  }

  if (ts.isPropertyAccessExpression(expression)) {
    return expression.name.text === "recordEvent" || expression.name.text === "createEvent";
  }

  return false;
}

function isBlockedTelemetryAttributeProperty(node: ts.Node): boolean {
  if (!ts.isPropertyAssignment(node)) {
    return false;
  }

  const propertyName = readPropertyName(node.name);
  return (
    propertyName !== undefined && blockedTelemetryAttributeNames.has(propertyName.toLowerCase())
  );
}

function readPropertyName(name: ts.PropertyName): string | undefined {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }

  return undefined;
}

function explicitCollectorConfigExists(root: string): boolean {
  const webConfig = readFileSync(join(root, "apps/web/src/config/env.ts"), "utf8");
  const mobileConfig = readFileSync(join(root, "apps/mobile/src/config/mobile-env.ts"), "utf8");

  return (
    webConfig.includes("VITE_PUBLIC_TELEMETRY_COLLECTOR_URL is required outside local/test") &&
    mobileConfig.includes("EXPO_PUBLIC_TELEMETRY_COLLECTOR_URL is required outside local/test")
  );
}
