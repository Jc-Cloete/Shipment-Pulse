import { cwd, exit } from "node:process";
import { runCustomize } from "./commands/customize.js";
import { runDoctor } from "./commands/doctor.js";
import { runProvision } from "./commands/provision.js";
import { runResetLocal } from "./commands/reset-local.js";
import { runSeed } from "./commands/seed.js";
import { runStatus } from "./commands/status.js";
import { runStop } from "./commands/stop.js";
import { runVerify } from "./commands/verify.js";
import { parseOutputMode, printCommandResult } from "./lib/format.js";

const [, , commandName, ...args] = process.argv;
const outputMode = parseOutputMode(args);

if (commandName === "doctor") {
  const result = runDoctor({ requiredOnly: args.includes("--required-only") });
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "customize") {
  const result = runCustomize(cwd(), args);
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "provision") {
  const result = runProvision(cwd(), args);
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "reset-local") {
  const result = runResetLocal(cwd(), args);
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "seed") {
  const result = runSeed(cwd(), args);
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "status") {
  const result = runStatus(cwd());
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "stop") {
  const result = runStop(cwd(), args);
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

if (commandName === "verify") {
  const result = runVerify(cwd(), {
    args,
    runCommands: args.includes("--run"),
  });
  printCommandResult(result, outputMode);
  exit(result.ok ? 0 : 1);
}

console.error(`Unknown command: ${commandName ?? "<missing>"}`);
console.error(
  "Available commands: customize, doctor, provision, reset-local, seed, status, stop, verify",
);
exit(2);
