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
  const ignoredRelativeDirectories = new Set([
    "apps/mobile/.expo",
    "apps/mobile/android",
    "apps/mobile/ios",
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
        if (ignoredRelativeDirectories.has(relative(root, absolutePath))) {
          continue;
        }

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
