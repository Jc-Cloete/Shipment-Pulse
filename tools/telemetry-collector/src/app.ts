import { Hono } from "hono";
import { parseTelemetryEnvelope } from "./validation.js";
import type { TelemetryDatabase } from "./database.js";

export type TelemetryCollectorApp = Hono;

export type TelemetryCollectorOptions = {
  readonly database: TelemetryDatabase;
  readonly nowMs?: (() => number) | undefined;
};

export function createTelemetryCollectorApp(
  options: TelemetryCollectorOptions,
): TelemetryCollectorApp {
  const app = new Hono();
  const nowMs = options.nowMs ?? Date.now;

  app.options("*", (context) => {
    applyCommonHeaders(context.header.bind(context));
    return context.body(null, 204);
  });

  app.get("/health", (context) => {
    applyCommonHeaders(context.header.bind(context));
    return context.json({ ok: true, service: "telemetry-collector" });
  });

  app.post("/v1/telemetry", async (context) => {
    applyCommonHeaders(context.header.bind(context));

    const body = await readJsonBody(context.req.raw);
    const parsed = parseTelemetryEnvelope(body);

    if (!parsed.ok) {
      return context.json({ error: "invalid_telemetry", reason: parsed.reason }, 400);
    }

    const summary = options.database.ingestEnvelope(parsed.envelope, nowMs());

    return context.json(
      {
        accepted: true,
        itemCount: summary.itemCount,
        traceId: summary.traceId,
      },
      202,
    );
  });

  app.get("/v1/traces", (context) => {
    applyCommonHeaders(context.header.bind(context));
    return context.json({ traces: options.database.listTraces() });
  });

  app.get("/v1/traces/:traceId", (context) => {
    applyCommonHeaders(context.header.bind(context));

    const trace = options.database.getTrace(context.req.param("traceId"));

    if (trace === null) {
      return context.json({ error: "not_found" }, 404);
    }

    return context.json(trace);
  });

  app.get("/v1/sessions/:sessionId", (context) => {
    applyCommonHeaders(context.header.bind(context));
    return context.json(options.database.getSession(context.req.param("sessionId")));
  });

  app.delete("/v1/local-data", (context) => {
    applyCommonHeaders(context.header.bind(context));

    if (context.req.query("confirm") !== "delete-local-telemetry") {
      return context.json({ error: "confirmation_required" }, 400);
    }

    options.database.clear();
    return context.json({ deleted: true });
  });

  return app;
}

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function applyCommonHeaders(setHeader: (name: string, value: string) => void): void {
  setHeader("access-control-allow-headers", "content-type");
  setHeader("access-control-allow-methods", "DELETE, GET, OPTIONS, POST");
  setHeader("access-control-allow-origin", "*");
  setHeader("cache-control", "no-store");
}
