import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type EnvPresenceRecord = {
  readonly name: string;
  readonly present: boolean;
};

export function writeIgnoredEnvPresence(
  root: string,
  relativePath: string,
  records: readonly EnvPresenceRecord[],
): void {
  const absolutePath = join(root, relativePath);
  mkdirSync(join(absolutePath, ".."), { recursive: true });
  writeFileSync(
    absolutePath,
    `${records.map((record) => `${record.name}_PRESENT=${record.present ? "true" : "false"}`).join("\n")}\n`,
    "utf8",
  );
}
