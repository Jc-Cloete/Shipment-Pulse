import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as ts from "typescript";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { pathExists } from "../lib/file-system.js";

type TableSummary = {
  readonly name: string;
  readonly fields: readonly FieldSummary[];
  readonly indexes: readonly IndexSummary[];
};

type FieldSummary = {
  readonly name: string;
  readonly validator: string;
};

type IndexSummary = {
  readonly name: string;
  readonly fields: readonly string[];
};

export function checkSchemaSummary(root: string): readonly CheckResult[] {
  const expected = generateSchemaSummary(root);
  const summaryPath = "docs/generated/schema-summary.md";
  const actual = readFileSync(join(root, summaryPath), "utf8");

  if (actual === expected) {
    return [passingCheck("schema-summary", "generated schema summary is current")];
  }

  return [
    failingCheck(
      "schema-summary",
      `${summaryPath} is stale; update it from convex/schema.ts metadata`,
    ),
  ];
}

export function generateSchemaSummary(root: string): string {
  const schemaSource = readFileSync(join(root, "convex/schema.ts"), "utf8");
  return generateSchemaSummaryFromSource(schemaSource, {
    hasSeedFunction: pathExists(root, "convex/internal/seed.ts"),
  });
}

export function generateSchemaSummaryFromSource(
  schemaSource: string,
  options: { readonly hasSeedFunction: boolean },
): string {
  const sourceFile = ts.createSourceFile(
    "schema.ts",
    schemaSource,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const tables = extractTables(sourceFile);
  const lines = [
    "# Schema Summary",
    "",
    "Generated: 2026-06-12",
    "Source command: `./scripts/verify`",
    "Edit policy: Do not edit manually after generators are implemented.",
    "",
    "## Tables",
    "",
    ...tables.flatMap((table) => formatTable(table)),
    "## Auth Model",
    "",
    "- Clerk and deterministic local/test JWT identities map into the internal `users` table.",
    "- Domain rows reference internal Convex user IDs, not provider IDs.",
    "- Local/test auth is contained to `APP_ENV=local` and `APP_ENV=test`.",
    "",
    "## Internal Functions",
    "",
    options.hasSeedFunction
      ? "- `internal/seed:seedLocalData`: idempotent local/test seed for deterministic logistics users, organizations, shipments, checkpoints, exceptions, and proof of delivery."
      : "- No internal seed functions are currently present.",
    "",
  ];

  return lines.join("\n");
}

function extractTables(sourceFile: ts.SourceFile): readonly TableSummary[] {
  const schemaExpression = findSchemaObject(sourceFile);

  if (schemaExpression === null) {
    return [];
  }

  return schemaExpression.properties.flatMap((property) => {
    if (!ts.isPropertyAssignment(property)) {
      return [];
    }

    const name = propertyNameToString(property.name);

    if (name === null) {
      return [];
    }

    return [extractTable(sourceFile, name, property.initializer)];
  });
}

function findSchemaObject(sourceFile: ts.SourceFile): ts.ObjectLiteralExpression | null {
  for (const statement of sourceFile.statements) {
    if (!ts.isExportAssignment(statement) || !ts.isCallExpression(statement.expression)) {
      continue;
    }

    const expression = statement.expression;

    if (!ts.isIdentifier(expression.expression) || expression.expression.text !== "defineSchema") {
      continue;
    }

    const [schemaArg] = expression.arguments;

    if (schemaArg !== undefined && ts.isObjectLiteralExpression(schemaArg)) {
      return schemaArg;
    }
  }

  return null;
}

function extractTable(
  sourceFile: ts.SourceFile,
  name: string,
  expression: ts.Expression,
): TableSummary {
  const indexes: IndexSummary[] = [];
  let currentExpression = expression;

  while (ts.isCallExpression(currentExpression)) {
    const calledExpression = currentExpression.expression;

    if (ts.isPropertyAccessExpression(calledExpression) && calledExpression.name.text === "index") {
      indexes.unshift(extractIndex(currentExpression));
      currentExpression = calledExpression.expression;
      continue;
    }

    break;
  }

  return {
    name,
    fields: extractFields(sourceFile, currentExpression),
    indexes,
  };
}

function extractFields(
  sourceFile: ts.SourceFile,
  expression: ts.Expression,
): readonly FieldSummary[] {
  if (!ts.isCallExpression(expression)) {
    return [];
  }

  if (!ts.isIdentifier(expression.expression) || expression.expression.text !== "defineTable") {
    return [];
  }

  const [fieldsArg] = expression.arguments;

  if (fieldsArg === undefined || !ts.isObjectLiteralExpression(fieldsArg)) {
    return [];
  }

  return fieldsArg.properties.flatMap((property) => {
    if (!ts.isPropertyAssignment(property)) {
      return [];
    }

    const name = propertyNameToString(property.name);

    if (name === null) {
      return [];
    }

    return [{ name, validator: property.initializer.getText(sourceFile) }];
  });
}

function extractIndex(expression: ts.CallExpression): IndexSummary {
  const [nameArg, fieldsArg] = expression.arguments;
  const name = nameArg !== undefined && ts.isStringLiteral(nameArg) ? nameArg.text : "unknown";
  const fields =
    fieldsArg !== undefined && ts.isArrayLiteralExpression(fieldsArg)
      ? fieldsArg.elements.flatMap((element) => (ts.isStringLiteral(element) ? [element.text] : []))
      : [];

  return { name, fields };
}

function propertyNameToString(name: ts.PropertyName): string | null {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text;
  }

  return null;
}

function formatTable(table: TableSummary): readonly string[] {
  const fieldRows = table.fields.map((field) => ({
    field: `\`${field.name}\``,
    validator: `\`${field.validator}\``,
  }));
  const fieldWidth = maxLength(["Field", ...fieldRows.map((row) => row.field)]);
  const validatorWidth = maxLength(["Validator", ...fieldRows.map((row) => row.validator)]);

  return [
    `### ${table.name}`,
    "",
    `| ${padCell("Field", fieldWidth)} | ${padCell("Validator", validatorWidth)} |`,
    `| ${"-".repeat(fieldWidth)} | ${"-".repeat(validatorWidth)} |`,
    ...fieldRows.map((row) => {
      return `| ${padCell(row.field, fieldWidth)} | ${padCell(row.validator, validatorWidth)} |`;
    }),
    "",
    "Indexes:",
    "",
    ...table.indexes.map((index) => `- \`${index.name}\`: ${index.fields.join(", ")}`),
    "",
  ];
}

function maxLength(values: readonly string[]): number {
  return Math.max(...values.map((value) => value.length));
}

function padCell(value: string, width: number): string {
  return value.padEnd(width, " ");
}
