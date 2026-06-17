import { readFileSync } from "node:fs";
import { join } from "node:path";

export type PackageDependencyType = "dependencies" | "devDependencies";

export type PackageJsonData = {
  readonly dependencies: Readonly<Record<string, string>>;
  readonly devDependencies: Readonly<Record<string, string>>;
  readonly license: string | undefined;
  readonly name: string;
  readonly path: string;
  readonly private: boolean;
  readonly version: string;
};

type JsonObject = { readonly [key: string]: JsonValue };
type JsonPrimitive = boolean | number | string | null;
type JsonValue = JsonObject | JsonPrimitive | readonly JsonValue[];

export function readPackageJson(root: string, path: string): PackageJsonData {
  const parsed = parseJsonObject(readFileSync(join(root, path), "utf8"), path);
  return {
    dependencies: readStringRecord(parsed["dependencies"]),
    devDependencies: readStringRecord(parsed["devDependencies"]),
    license: readOptionalString(parsed["license"]),
    name: readRequiredString(parsed, "name", path),
    path,
    private: parsed["private"] === true,
    version: readOptionalString(parsed["version"]) ?? "0.0.0",
  };
}

export function parseJsonObject(source: string, label: string): JsonObject {
  const value: unknown = JSON.parse(source);

  if (!isJsonObject(value)) {
    throw new Error(`${label} must contain a JSON object`);
  }

  return value;
}

function readRequiredString(object: JsonObject, key: string, label: string): string {
  const value = readOptionalString(object[key]);

  if (value === undefined) {
    throw new Error(`${label} must define ${key}`);
  }

  return value;
}

function readOptionalString(value: JsonValue | undefined): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function readStringRecord(value: JsonValue | undefined): Readonly<Record<string, string>> {
  if (!isJsonObject(value)) {
    return {};
  }

  const entries = Object.entries(value).flatMap(([key, entryValue]) =>
    typeof entryValue === "string" ? [[key, entryValue] as const] : [],
  );

  return Object.fromEntries(entries);
}

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
