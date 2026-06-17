import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TemplateIdentity } from "./identity.js";

export type CustomizeState = {
  readonly appliedAt: string;
  readonly identity: TemplateIdentity;
  readonly replacementCount: number;
};

export const customizeStatePath = ".local/generated/customize-state.json";

export function writeCustomizeState(root: string, state: CustomizeState): void {
  const absolutePath = join(root, customizeStatePath);
  mkdirSync(join(absolutePath, ".."), { recursive: true });
  writeFileSync(absolutePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}
