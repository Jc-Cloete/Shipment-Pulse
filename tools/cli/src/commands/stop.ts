import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { passingCheck, type CommandResult } from "../lib/check-result.js";

export type StopPlan = {
  readonly description: string;
  readonly services: readonly string[];
  readonly tmuxSessions: readonly string[];
};

export function buildStopPlan(): StopPlan {
  return {
    description:
      "Stop repo-managed services using .local pid metadata and known tmux session names.",
    services: ["local-auth", "telemetry-collector", "convex", "web", "mobile"],
    tmuxSessions: [
      "shipment-pulse-local-auth",
      "shipment-pulse-telemetry",
      "shipment-pulse-convex",
      "shipment-pulse-web",
      "shipment-pulse-mobile",
    ],
  };
}

type ManagedServiceState = {
  readonly localAuth?: { readonly pid?: number };
  readonly telemetryCollector?: { readonly pid?: number };
  readonly convex?: { readonly pid?: number };
  readonly web?: { readonly pid?: number };
  readonly mobile?: { readonly pid?: number };
};

export function runStop(root: string, args: readonly string[]): CommandResult {
  if (args.includes("--help")) {
    return {
      checks: [passingCheck("usage", "./scripts/stop [--help]")],
      ok: true,
      title: "Stop Help",
    };
  }

  const plan = buildStopPlan();
  const killedPids = killRecordedPids(root);

  for (const session of plan.tmuxSessions) {
    spawnSync("tmux", ["kill-session", "-t", session], { stdio: "ignore" });
  }

  return {
    checks: [
      passingCheck(
        "stop",
        `stopped managed sessions: ${plan.services.join(", ")}; recorded pids signaled: ${killedPids.toString()}`,
      ),
    ],
    ok: true,
    title: "Stop",
  };
}

function killRecordedPids(root: string): number {
  const absolutePath = join(root, ".local/generated/local-services.json");

  if (!existsSync(absolutePath)) {
    return 0;
  }

  const state = JSON.parse(readFileSync(absolutePath, "utf8")) as ManagedServiceState;
  const pids = [
    state.localAuth?.pid,
    state.telemetryCollector?.pid,
    state.convex?.pid,
    state.web?.pid,
    state.mobile?.pid,
  ].filter((pid): pid is number => typeof pid === "number" && Number.isInteger(pid) && pid > 0);

  let killed = 0;
  for (const pid of pids) {
    try {
      process.kill(pid, "SIGTERM");
      killed += 1;
    } catch {
      // Stale PID metadata is expected after manual restarts; tmux session cleanup follows.
    }
  }

  return killed;
}
