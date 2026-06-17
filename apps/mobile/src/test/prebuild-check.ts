import { spawnSync } from "node:child_process";
import { cpSync, existsSync, rmSync, symlinkSync } from "node:fs";
import { basename, resolve } from "node:path";

const keepOutput = process.argv.includes("--keep-output");
const appRoot = process.cwd();
const repoRoot = resolve(appRoot, "../..");
const outputRoot = resolve(repoRoot, ".local/generated/mobile-prebuild-check");
const appNodeModules = resolve(appRoot, "node_modules");
const rootNodeModules = resolve(repoRoot, "node_modules");
const outputNodeModules = resolve(outputRoot, "node_modules");
const expoBin = resolve(repoRoot, "node_modules/.bin/expo");

function main(): void {
  prepareOutput();
  runExpoPrebuild();
  assertGeneratedNativeFolders();

  if (!keepOutput) {
    rmSync(outputRoot, { force: true, recursive: true });
  }
}

function prepareOutput(): void {
  rmSync(outputRoot, { force: true, recursive: true });
  cpSync(appRoot, outputRoot, {
    filter: (source) => {
      const name = basename(source);
      return name !== "dist" && name !== "ios" && name !== "android" && name !== "node_modules";
    },
    recursive: true,
  });

  if (existsSync(appNodeModules)) {
    symlinkSync(appNodeModules, outputNodeModules, "dir");
  } else if (existsSync(rootNodeModules)) {
    symlinkSync(rootNodeModules, outputNodeModules, "dir");
  }
}

function runExpoPrebuild(): void {
  const result = spawnSync(expoBin, ["prebuild", "--no-install", "--platform", "all"], {
    cwd: outputRoot,
    stdio: "inherit",
  });

  if (result.status !== 0) {
    throw new Error("Expo prebuild check failed");
  }
}

function assertGeneratedNativeFolders(): void {
  if (!existsSync(resolve(outputRoot, "ios"))) {
    throw new Error("Expo prebuild check did not generate ios/");
  }

  if (!existsSync(resolve(outputRoot, "android"))) {
    throw new Error("Expo prebuild check did not generate android/");
  }
}

main();
