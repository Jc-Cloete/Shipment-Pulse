import { describe, expect, it } from "vitest";
import { buildResetLocalPlan, parseLifecycleTarget } from "./reset-local.js";
import {
  buildSeedPlan,
  parseConvexEnvList,
  validateRemoteSeedEnv,
  parseSeedTarget,
} from "./seed.js";
import { buildStopPlan } from "./stop.js";

describe("local lifecycle command planning", () => {
  it("refuses non-local lifecycle targets", () => {
    expect(parseLifecycleTarget("local")).toBe("local");
    expect(parseLifecycleTarget("test")).toBe("test");
    expect(() => parseLifecycleTarget("staging")).toThrow("local/test");
  });

  it("prints deletion targets before reset", () => {
    const plan = buildResetLocalPlan({ seed: true, target: "local", yes: false });

    expect(plan.requiresConfirmation).toBe(true);
    expect(plan.paths).toContain(".convex");
    expect(plan.afterActions).toContain("seed");
  });

  it("allows remote seed targets only through seed-specific parsing", () => {
    expect(parseSeedTarget("local")).toBe("local");
    expect(parseSeedTarget("test")).toBe("test");
    expect(parseSeedTarget("staging")).toBe("staging");
    expect(parseSeedTarget("production")).toBe("production");
    expect(() => parseSeedTarget("preview")).toThrow("Unknown seed target");
  });

  it("requires explicit remote demo seed flags", () => {
    expect(buildSeedPlan(["--target", "local"]).ok).toBe(true);
    expect(buildSeedPlan(["--target", "staging"]).ok).toBe(false);
    expect(buildSeedPlan(["--target", "staging", "--allow-remote-demo-seed"]).ok).toBe(true);
    expect(buildSeedPlan(["--target", "production", "--allow-remote-demo-seed"]).ok).toBe(false);
    expect(
      buildSeedPlan([
        "--target",
        "production",
        "--allow-remote-demo-seed",
        "--confirm-production-demo-seed",
      ]).ok,
    ).toBe(true);
  });

  it("uses production Convex target semantics and validates remote seed env", () => {
    expect(
      buildSeedPlan([
        "--target",
        "production",
        "--allow-remote-demo-seed",
        "--confirm-production-demo-seed",
      ]).preflightCommand,
    ).toEqual(["pnpm", "convex", "env", "list", "--prod"]);
    expect(
      buildSeedPlan([
        "--target",
        "production",
        "--allow-remote-demo-seed",
        "--confirm-production-demo-seed",
      ]).command,
    ).toEqual(["pnpm", "convex", "run", "--prod", "internal/seed:seedLocalData"]);
    expect(
      parseConvexEnvList("APP_ENV=production\nPUBLIC_DEMO_MODE=true\nALLOW_DEMO_SEED=true\n"),
    ).toEqual({
      ALLOW_DEMO_SEED: "true",
      APP_ENV: "production",
      PUBLIC_DEMO_MODE: "true",
    });
    expect(validateRemoteSeedEnv("production", { APP_ENV: "local" })).toContain(
      "APP_ENV=production",
    );
    expect(
      validateRemoteSeedEnv("production", {
        ALLOW_DEMO_SEED: "true",
        APP_ENV: "production",
        PUBLIC_DEMO_MODE: "true",
      }),
    ).toBeNull();
  });

  it("allows explicit Convex deployment names for staging seed targets", () => {
    expect(
      buildSeedPlan([
        "--target",
        "staging",
        "--allow-remote-demo-seed",
        "--deployment",
        "loyal-cheetah-0",
      ]).preflightCommand,
    ).toEqual(["pnpm", "convex", "env", "list", "--deployment", "loyal-cheetah-0"]);
    expect(
      buildSeedPlan([
        "--target",
        "staging",
        "--allow-remote-demo-seed",
        "--deployment",
        "loyal-cheetah-0",
      ]).command,
    ).toEqual([
      "pnpm",
      "convex",
      "run",
      "--deployment",
      "loyal-cheetah-0",
      "internal/seed:seedLocalData",
    ]);
    expect(
      buildSeedPlan(["--target", "staging", "--allow-remote-demo-seed"], {
        CONVEX_STAGING_DEPLOYMENT: "loyal-cheetah-0",
      }).command,
    ).toContain("loyal-cheetah-0");
  });

  it("allows explicit Convex deployment names for production seed targets", () => {
    expect(
      buildSeedPlan([
        "--target",
        "production",
        "--allow-remote-demo-seed",
        "--confirm-production-demo-seed",
        "--deployment",
        "unique-swan-357",
      ]).preflightCommand,
    ).toEqual(["pnpm", "convex", "env", "list", "--deployment", "unique-swan-357"]);
    expect(
      buildSeedPlan(
        ["--target", "production", "--allow-remote-demo-seed", "--confirm-production-demo-seed"],
        {
          CONVEX_PRODUCTION_DEPLOYMENT: "unique-swan-357",
        },
      ).command,
    ).toContain("unique-swan-357");
  });

  it("only stops repo-managed services", () => {
    const plan = buildStopPlan();

    expect(plan.services).toEqual(["local-auth", "telemetry-collector", "convex", "web", "mobile"]);
    expect(plan.description).toContain(".local");
  });
});
