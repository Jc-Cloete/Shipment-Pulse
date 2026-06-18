import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as ts from "typescript";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";

export function checkSourcePolicy(root: string): readonly CheckResult[] {
  const files = listFiles(root).filter(isTypeScriptSourceFile);
  const envViolations = files.filter((file) => {
    if (
      file.startsWith("packages/env/") ||
      file === "convex/env.ts" ||
      file === "apps/mobile/src/config/mobile-env.ts" ||
      file === "apps/web/src/config/env.ts" ||
      file === "tools/cli/src/lib/env.ts"
    ) {
      return false;
    }

    const source = readFileSync(join(root, file), "utf8");
    return containsRawEnvAccess(source);
  });
  const browserStorageViolations = files.filter((file) => {
    if (file === "apps/web/src/storage/web-storage.ts") {
      return false;
    }

    const source = readFileSync(join(root, file), "utf8");
    return containsRawBrowserStorageAccess(source);
  });
  const localAuthHookViolations = files.filter((file) => {
    if (file.endsWith("/auth/local-auth.tsx") || file.endsWith("/auth/local-auth.ts")) {
      return false;
    }

    const source = readFileSync(join(root, file), "utf8");
    return containsUnsafeLocalAuthHookAccess(source);
  });

  const violations = [...envViolations, ...browserStorageViolations, ...localAuthHookViolations];

  if (violations.length === 0) {
    return [
      passingCheck(
        "source-policy",
        "no raw env, browser storage, or real-environment local auth access outside boundaries",
      ),
    ];
  }

  return [
    ...envViolations.map((file) => failingCheck("source-policy", `${file} uses raw env access`)),
    ...browserStorageViolations.map((file) =>
      failingCheck("source-policy", `${file} uses raw browser storage access`),
    ),
    ...localAuthHookViolations.map((file) =>
      failingCheck(
        "source-policy",
        `${file} calls useLocalAuth outside a Local* local/test-only component`,
      ),
    ),
  ];
}

function isTypeScriptSourceFile(file: string): boolean {
  return (file.endsWith(".ts") || file.endsWith(".tsx")) && !file.endsWith(".d.ts");
}

export function containsRawEnvAccess(source: string): boolean {
  return containsSourcePattern(source, isRawEnvNode);
}

export function containsRawBrowserStorageAccess(source: string): boolean {
  return containsSourcePattern(source, isRawBrowserStorageNode);
}

export function containsUnsafeLocalAuthHookAccess(source: string): boolean {
  const sourceFile = ts.createSourceFile(
    "source.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const localAuthHookNames = new Set(["useLocalAuth"]);
  const localAuthNamespaceNames = new Set<string>();

  let found = false;

  collectLocalAuthImports(sourceFile, localAuthHookNames, localAuthNamespaceNames);

  function visit(node: ts.Node): void {
    if (found) {
      return;
    }

    if (
      isUseLocalAuthCall(node, localAuthHookNames, localAuthNamespaceNames) &&
      !isInsideLocalOnlyFunction(node)
    ) {
      found = true;
      return;
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return found;
}

function collectLocalAuthImports(
  node: ts.Node,
  localAuthHookNames: Set<string>,
  localAuthNamespaceNames: Set<string>,
): void {
  if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
    collectLocalAuthImportClause(
      node.moduleSpecifier.text,
      node.importClause,
      localAuthHookNames,
      localAuthNamespaceNames,
    );
  }

  ts.forEachChild(node, (child) => {
    collectLocalAuthImports(child, localAuthHookNames, localAuthNamespaceNames);
  });
}

function collectLocalAuthImportClause(
  moduleSpecifier: string,
  importClause: ts.ImportClause | undefined,
  localAuthHookNames: Set<string>,
  localAuthNamespaceNames: Set<string>,
): void {
  if (importClause === undefined || !isLocalAuthModule(moduleSpecifier)) {
    return;
  }

  const namedBindings = importClause.namedBindings;

  if (namedBindings === undefined) {
    return;
  }

  if (ts.isNamespaceImport(namedBindings)) {
    localAuthNamespaceNames.add(namedBindings.name.text);
    return;
  }

  for (const element of namedBindings.elements) {
    const importedName = element.propertyName?.text ?? element.name.text;

    if (importedName === "useLocalAuth") {
      localAuthHookNames.add(element.name.text);
    }
  }
}

function isLocalAuthModule(moduleSpecifier: string): boolean {
  return (
    moduleSpecifier === "local-auth" ||
    moduleSpecifier === "local-auth.js" ||
    moduleSpecifier.endsWith("/local-auth") ||
    moduleSpecifier.endsWith("/local-auth.js")
  );
}

function containsSourcePattern(source: string, predicate: (node: ts.Node) => boolean): boolean {
  const sourceFile = ts.createSourceFile(
    "source.tsx",
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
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

function isUseLocalAuthCall(
  node: ts.Node,
  localAuthHookNames: Set<string>,
  localAuthNamespaceNames: Set<string>,
): boolean {
  if (!ts.isCallExpression(node)) {
    return false;
  }

  if (ts.isIdentifier(node.expression)) {
    return localAuthHookNames.has(node.expression.text);
  }

  return (
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === "useLocalAuth" &&
    ts.isIdentifier(node.expression.expression) &&
    localAuthNamespaceNames.has(node.expression.expression.text)
  );
}

function isInsideLocalOnlyFunction(node: ts.Node): boolean {
  const functionName = getEnclosingFunctionName(node);
  return functionName !== undefined && functionName.startsWith("Local");
}

function getEnclosingFunctionName(node: ts.Node): string | undefined {
  for (let current = node.parent; !ts.isSourceFile(current); current = current.parent) {
    if (ts.isFunctionDeclaration(current) || ts.isFunctionExpression(current)) {
      return current.name?.text;
    }

    if (ts.isArrowFunction(current)) {
      return getArrowFunctionName(current);
    }
  }

  return undefined;
}

function getArrowFunctionName(node: ts.ArrowFunction): string | undefined {
  const parent = node.parent;

  if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }

  if (ts.isPropertyAssignment(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }

  return undefined;
}

function isRawEnvNode(node: ts.Node): boolean {
  return ts.isPropertyAccessExpression(node) && isRawEnvExpression(node);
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

function isRawBrowserStorageNode(node: ts.Node): boolean {
  if (ts.isIdentifier(node)) {
    return node.text === "localStorage" || node.text === "sessionStorage";
  }

  if (ts.isPropertyAccessExpression(node)) {
    if (node.name.text === "localStorage" || node.name.text === "sessionStorage") {
      return isBrowserGlobal(node.expression);
    }

    return (
      ts.isIdentifier(node.expression) &&
      (node.expression.text === "localStorage" || node.expression.text === "sessionStorage")
    );
  }

  if (ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression)) {
    const name = node.argumentExpression.text;
    return (
      (name === "localStorage" || name === "sessionStorage") && isBrowserGlobal(node.expression)
    );
  }

  return false;
}

function isBrowserGlobal(node: ts.Expression): boolean {
  return (
    (ts.isIdentifier(node) && (node.text === "window" || node.text === "globalThis")) ||
    node.kind === ts.SyntaxKind.ThisKeyword
  );
}
