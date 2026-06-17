import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";
import { listFiles } from "../lib/file-system.js";
import { readPackageJson } from "./package-json.js";

const forbiddenDependencies = [
  {
    names: ["@tanstack/react-query", "react-query", "swr"],
    reason: "Use Convex live queries and typed Convex hooks for server state.",
  },
  {
    names: ["redux", "@reduxjs/toolkit", "mobx"],
    reason:
      "Use local React state, route state, and shared domain helpers until product needs prove otherwise.",
  },
  {
    names: ["apollo", "@apollo/client", "graphql-request", "urql"],
    reason: "Convex is the backend boundary; GraphQL clients are not part of the baseline.",
  },
  {
    names: ["styled-components", "@emotion/react", "@emotion/styled"],
    reason: "Use the in-house UI packages and shared tokens.",
  },
  {
    names: ["tailwindcss", "nativewind"],
    reason: "Use the in-house UI packages and shared tokens.",
  },
  {
    names: ["storybook", "@storybook/react", "@storybook/react-vite"],
    reason:
      "The lean baseline uses local component gallery routes; Storybook is a later specialization.",
  },
  {
    names: ["@opentelemetry/api", "@opentelemetry/sdk-node", "@sentry/react", "posthog-js"],
    reason: "Use the typed telemetry adapter; vendor SDKs are a future adapter path.",
  },
] as const;

export function checkForbiddenDependencies(root: string): readonly CheckResult[] {
  const packageJsonFiles = listFiles(root).filter(
    (file) => file === "package.json" || file.endsWith("/package.json"),
  );
  const violations = packageJsonFiles.flatMap((file) => {
    const packageJson = readPackageJson(root, file);
    const directDependencyNames = new Set([
      ...Object.keys(packageJson.dependencies),
      ...Object.keys(packageJson.devDependencies),
    ]);

    return forbiddenDependencies.flatMap((policy) =>
      policy.names.flatMap((dependencyName) =>
        directDependencyNames.has(dependencyName)
          ? [
              failingCheck(
                "forbidden-dependencies",
                `${file} depends on ${dependencyName}. ${policy.reason}`,
              ),
            ]
          : [],
      ),
    );
  });

  if (violations.length === 0) {
    return [passingCheck("forbidden-dependencies", "no forbidden direct dependencies found")];
  }

  return violations;
}
