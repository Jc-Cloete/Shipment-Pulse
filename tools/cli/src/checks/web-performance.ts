import { readFileSync } from "node:fs";
import { join } from "node:path";
import { failingCheck, passingCheck, type CheckResult } from "../lib/check-result.js";

export function checkWebPerformance(root: string): readonly CheckResult[] {
  const checks: CheckResult[] = [];
  const lighthouseConfig = readFileSync(join(root, "apps/web/lighthouserc.cjs"), "utf8");
  const appProviders = readFileSync(join(root, "apps/web/src/app/AppProviders.tsx"), "utf8");
  const routeTree = readFileSync(join(root, "apps/web/src/route-tree.tsx"), "utf8");
  const layout = readFileSync(join(root, "apps/web/src/routes/app/layout.tsx"), "utf8");

  checks.push(
    [
      "categories:performance",
      "categories:accessibility",
      "categories:best-practices",
      "categories:seo",
    ].every((category) => lighthouseConfig.includes(`"${category}": ["error", { minScore: 1 }]`))
      ? passingCheck("web-performance", "Lighthouse requires 100 in all baseline categories")
      : failingCheck(
          "web-performance",
          "Lighthouse must require 100 in performance, accessibility, best-practices, and SEO",
        ),
  );
  checks.push(
    lighthouseConfig.includes('outputDir: "../../.local/lighthouse"')
      ? passingCheck("web-performance", "Lighthouse output stays in ignored local artifacts")
      : failingCheck("web-performance", "Lighthouse output must stay under .local"),
  );
  checks.push(
    routeTree.includes("localOnlyRoutes") &&
      routeTree.includes('webConfig.appEnv === "local" || webConfig.appEnv === "test"') &&
      layout.includes("showLocalTools")
      ? passingCheck(
          "web-performance",
          "local trace viewer and dev gallery are gated out of staging/production routes",
        )
      : failingCheck(
          "web-performance",
          "trace viewer and dev gallery must be local/test-only routes",
        ),
  );
  checks.push(
    rootShellKeepsProtectedProvidersLazy(appProviders)
      ? passingCheck(
          "web-performance",
          "root web shell keeps Clerk and Convex behind lazy auth/app boundaries",
        )
      : failingCheck(
          "web-performance",
          "root web shell must not eagerly import Clerk or Convex providers",
        ),
  );
  checks.push(
    routeTreeKeepsNonPublicRoutesLazy(routeTree)
      ? passingCheck(
          "web-performance",
          "non-public web routes are loaded through lazy route components",
        )
      : failingCheck(
          "web-performance",
          "non-public web routes must be loaded through lazy route components",
        ),
  );

  return checks;
}

function rootShellKeepsProtectedProvidersLazy(appProviders: string): boolean {
  return ["@clerk/clerk-react", "convex/react", "convex/react-clerk"].every(
    (moduleName) => !importsModule(appProviders, moduleName),
  );
}

function routeTreeKeepsNonPublicRoutesLazy(routeTree: string): boolean {
  const lazyRouteModules = [
    "./routes/sign-in.js",
    "./routes/sign-up.js",
    "./routes/app/layout.js",
    "./routes/app/index.js",
    "./routes/app/shipments/index.js",
    "./routes/app/shipments/detail.js",
    "./routes/app/admin/operations.js",
    "./routes/app/admin/shipments/detail.js",
    "./routes/app/profile.js",
    "./routes/app/telemetry.js",
    "./routes/app/dev-components.js",
  ] as const;

  return (
    routeTree.includes("lazyRouteComponent") &&
    lazyRouteModules.every((moduleName) => !importsModule(routeTree, moduleName)) &&
    lazyRouteModules.every((moduleName) => routeTree.includes(`import("${moduleName}")`))
  );
}

function importsModule(source: string, moduleName: string): boolean {
  return (
    source.includes(`from "${moduleName}"`) ||
    source.includes(`from '${moduleName}'`) ||
    source.includes(`import "${moduleName}"`) ||
    source.includes(`import '${moduleName}'`)
  );
}
