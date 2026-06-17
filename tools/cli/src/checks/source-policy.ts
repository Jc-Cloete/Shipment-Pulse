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
      file === "apps/web/src/config/env.ts"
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

  const violations = [...envViolations, ...browserStorageViolations];

  if (violations.length === 0) {
    return [
      passingCheck("source-policy", "no raw env or browser storage access outside boundaries"),
    ];
  }

  return [
    ...envViolations.map((file) => failingCheck("source-policy", `${file} uses raw env access`)),
    ...browserStorageViolations.map((file) =>
      failingCheck("source-policy", `${file} uses raw browser storage access`),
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
