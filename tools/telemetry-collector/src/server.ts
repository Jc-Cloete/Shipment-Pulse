import { serve } from "@hono/node-server";
import { join } from "node:path";
import { createTelemetryCollectorApp } from "./app.js";
import { openTelemetryDatabase } from "./database.js";

const defaultPort = 4510;

export type TelemetryCollectorServerOptions = {
  readonly databasePath?: string | undefined;
  readonly host?: "127.0.0.1" | "0.0.0.0" | undefined;
  readonly port?: number | undefined;
};

export function startTelemetryCollectorServer(options: TelemetryCollectorServerOptions = {}): void {
  const host = options.host ?? "127.0.0.1";
  const port = options.port ?? defaultPort;
  const databasePath =
    options.databasePath ?? join(process.cwd(), ".local", "telemetry", "traces.sqlite");
  const database = openTelemetryDatabase(databasePath);
  const app = createTelemetryCollectorApp({ database });
  const server = serve({ fetch: app.fetch, hostname: host, port });

  process.stdout.write(
    `telemetry-collector listening at http://${host}:${String(port)} using ${databasePath}\n`,
  );

  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      database.close();
      server.close();
    });
  }
}

const entrypointPath = process.argv[1];

if (entrypointPath !== undefined && import.meta.url === `file://${entrypointPath}`) {
  startTelemetryCollectorServer(readServerOptions(process.argv));
}

function readServerOptions(argv: readonly string[]): TelemetryCollectorServerOptions {
  return {
    databasePath: readStringArgument(argv, "--database"),
    host: readHostArgument(argv),
    port: readPortArgument(argv),
  };
}

function readHostArgument(argv: readonly string[]): "127.0.0.1" | "0.0.0.0" | undefined {
  const host = readStringArgument(argv, "--host");

  if (host === undefined) {
    return undefined;
  }

  if (host === "127.0.0.1" || host === "0.0.0.0") {
    return host;
  }

  throw new Error("--host must be 127.0.0.1 or 0.0.0.0");
}

function readPortArgument(argv: readonly string[]): number | undefined {
  const portText = readStringArgument(argv, "--port");

  if (portText === undefined) {
    return undefined;
  }

  const port = Number(portText);

  if (Number.isInteger(port) && port > 0 && port <= 65_535) {
    return port;
  }

  throw new Error("--port must be a valid TCP port");
}

function readStringArgument(argv: readonly string[], name: string): string | undefined {
  const index = argv.indexOf(name);

  if (index === -1) {
    return undefined;
  }

  return argv[index + 1];
}
