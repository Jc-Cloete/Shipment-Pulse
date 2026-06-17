import { envEntriesForSurface, envMatrix, type EnvSurface } from "./env-matrix.js";

export type EnvExampleTargetId = "root" | "web" | "mobile" | "convex";

export type EnvExampleTarget = {
  readonly id: EnvExampleTargetId;
  readonly path: string;
  readonly surfaces: readonly EnvSurface[];
  readonly title: string;
};

export const envExampleTargets = [
  { id: "root", path: ".env.example", surfaces: ["ci", "scripts"], title: "Root" },
  { id: "web", path: "apps/web/.env.example", surfaces: ["web", "vercel"], title: "Web" },
  { id: "mobile", path: "apps/mobile/.env.example", surfaces: ["mobile", "eas"], title: "Mobile" },
  { id: "convex", path: "convex/.env.example", surfaces: ["convex"], title: "Convex" },
] as const satisfies readonly EnvExampleTarget[];

export function buildEnvExample(targetId: EnvExampleTargetId): string {
  const target = envExampleTargets.find((candidate) => candidate.id === targetId);

  if (target === undefined) {
    throw new Error(`Unknown env example target: ${targetId}`);
  }

  return [
    `# ${target.title} environment example`,
    "# Fake placeholder values only. Do not commit real secrets or provider IDs.",
    "",
    ...uniqueEntries(target.surfaces.flatMap((surface) => envEntriesForSurface(surface))).map(
      (entry) => `${entry.name}=${entry.example}`,
    ),
    "",
  ].join("\n");
}

export function buildEnvContractMarkdown(): string {
  const headers = [
    "Variable",
    "Visibility",
    "Required in",
    "Surfaces",
    "Provider destination",
    "Validation",
    "Example",
  ] as const;
  const rows = envMatrix.map((entry) => [
    `\`${entry.name}\``,
    entry.visibility,
    formatList(entry.requiredIn),
    formatList(entry.surfaces),
    entry.providerDestination,
    entry.validationRule,
    `\`${entry.example}\``,
  ]);

  return [
    "# Env Contract",
    "",
    "Generated from: `packages/env/src/env-matrix.ts`",
    "Generation method: `packages/env/src/env-examples.ts`",
    "Verification status: Verified",
    "",
    ...formatMarkdownTable(headers, rows),
    "",
  ].join("\n");
}

function uniqueEntries(
  entries: readonly (typeof envMatrix)[number][],
): readonly (typeof envMatrix)[number][] {
  const seen = new Set<string>();

  return entries.filter((entry) => {
    if (seen.has(entry.name)) {
      return false;
    }

    seen.add(entry.name);
    return true;
  });
}

function formatList(values: readonly string[]): string {
  return values.length === 0 ? "optional" : values.join(", ");
}

function formatMarkdownTable(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): readonly string[] {
  const widths = headers.map((header, index) =>
    Math.max(header.length, 3, ...rows.map((row) => row[index]?.length ?? 0)),
  );

  return [
    formatMarkdownTableRow(headers, widths),
    formatMarkdownTableRow(
      widths.map((width) => "-".repeat(width)),
      widths,
    ),
    ...rows.map((row) => formatMarkdownTableRow(row, widths)),
  ];
}

function formatMarkdownTableRow(cells: readonly string[], widths: readonly number[]): string {
  return `| ${cells.map((cell, index) => cell.padEnd(widths[index] ?? 0, " ")).join(" | ")} |`;
}
