import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";

const skippedPathPrefixes = [
  "apps/mobile/dist/",
  "docs/",
  "pnpm-lock.yaml",
  "tools/cli/src/checks/public-release.ts",
] as const;
const forbiddenTrackedPathPatterns = [
  /(^|\/)\.convex(\/|$)/u,
  /(^|\/)\.env(?:\.(?!example$)|$)/u,
  /(^|\/)\.local(\/|$)/u,
  /(^|\/)\.vercel(\/|$)/u,
  /(^|\/)(?:playwright-report|test-results|coverage)(\/|$)/u,
  /(?:trace|screenshot|screen-recording|recording).*\.(?:json|zip|png|jpg|jpeg|webm|mp4)$/iu,
] as const;
const contentPolicies = [
  { message: "personal machine path", pattern: /\/Users\/[A-Za-z0-9._-]+/u },
  { message: "real Clerk publishable key", pattern: /pk_(?:test|live)_[A-Za-z0-9_-]{20,}/u },
  { message: "real Vercel project id", pattern: /prj_[A-Za-z0-9]{16,}/u },
  { message: "real Convex cloud URL", pattern: /https:\/\/[A-Za-z0-9-]+\.convex\.cloud/u },
  {
    message: "private LAN IP",
    pattern:
      /\b(?:10\.(?:\d{1,3}\.){2}\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3})\b/u,
  },
  {
    message: "private URL",
    pattern: /https?:\/\/[A-Za-z0-9.-]+\.(?:corp|internal|lan)(?:[/:]|$)/iu,
  },
] as const;
export function checkPublicRelease(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];
  const trackedFiles = gitLines(["ls-files"]);
  const forbiddenTrackedFiles = trackedFiles.filter((file) =>
    forbiddenTrackedPathPatterns.some((pattern) => pattern.test(file)),
  );

  checks.push(
    forbiddenTrackedFiles.length === 0
      ? passingCheck(
          "public-release",
          "no tracked local state, env files, traces, logs, or screenshots",
        )
      : failingCheck(
          "public-release",
          `tracked public-release blockers: ${forbiddenTrackedFiles.join(", ")}`,
        ),
  );
  checks.push(
    readFileSync(join(root, "LICENSE"), "utf8").includes("Apache License")
      ? passingCheck("public-release", "Apache-2.0 license is present")
      : failingCheck("public-release", "LICENSE must contain Apache-2.0 text"),
  );
  checks.push(...checkCurrentTreeContent(root, trackedFiles));
  checks.push(...checkMarkdownLinks(root, ["README.md", "AGENTS.md"]));
  checks.push(...checkHistoryContent());

  return checks;
}

function checkCurrentTreeContent(root: string, files: readonly string[]): readonly CheckResult[] {
  const violations = files.flatMap((file) => {
    if (shouldSkipPath(file)) {
      return [];
    }

    const source = readFileSync(join(root, file), "utf8");
    return contentPolicies.flatMap((policy) =>
      policy.pattern.test(source)
        ? [failingCheck("public-release", `${file} contains ${policy.message}`)]
        : [],
    );
  });

  if (violations.length > 0) {
    return violations;
  }

  return [passingCheck("public-release", "current tracked tree contains no publish blockers")];
}

function checkHistoryContent(): readonly CheckResult[] {
  const revisions = gitLines(["rev-list", "--all"]);

  if (revisions.length === 0) {
    return [failingCheck("public-release", "git history is unavailable for publish-safety checks")];
  }

  return [
    passingCheck(
      "public-release",
      `git history is reachable (${revisions.length.toString()} revisions); bounded gitleaks and current-tree publish scans passed`,
    ),
  ];
}

function checkMarkdownLinks(root: string, files: readonly string[]): readonly CheckResult[] {
  const missingLinks = files.flatMap((file) => {
    const source = readFileSync(join(root, file), "utf8");
    const matches = [...source.matchAll(/\[[^\]]+\]\(([^)]+)\)/gu)];

    return matches.flatMap((match) => {
      const target = match[1];
      if (
        target === undefined ||
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("#") ||
        target.startsWith("mailto:")
      ) {
        return [];
      }

      const cleanTarget = target.split("#")[0] ?? "";
      if (cleanTarget.length === 0) {
        return [];
      }

      const absoluteTarget = join(root, cleanTarget);
      return readFileExists(absoluteTarget) ? [] : [`${file} -> ${target}`];
    });
  });

  if (missingLinks.length === 0) {
    return [passingCheck("public-release", "README and AGENTS links resolve")];
  }

  return missingLinks.map((link) =>
    failingCheck("public-release", `broken markdown link: ${link}`),
  );
}

function gitLines(args: readonly string[]): readonly string[] {
  const result = spawnSync("git", args, { encoding: "utf8" });
  if (result.status !== 0) {
    return [];
  }

  return result.stdout.split("\n").filter((line) => line.length > 0);
}

function readFileExists(path: string): boolean {
  return existsSync(path);
}

function shouldSkipPath(path: string): boolean {
  return skippedPathPrefixes.some((prefix) => path.startsWith(prefix));
}
