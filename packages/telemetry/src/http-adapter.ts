import type { TelemetryAdapter } from "./adapters.js";
import type { TelemetryEnvelope } from "./spans.js";

export type TelemetryFetch = typeof fetch;

export type HttpTelemetryAdapterOptions = {
  readonly collectorUrl: string;
  readonly fetchImpl?: TelemetryFetch | undefined;
};

export function createHttpTelemetryAdapter(options: HttpTelemetryAdapterOptions): TelemetryAdapter {
  const fetchImpl = options.fetchImpl ?? fetch;
  const ingestUrl = telemetryIngestUrl(options.collectorUrl);

  return {
    name: "http",
    send: async (envelope: TelemetryEnvelope) => {
      const response = await fetchImpl(ingestUrl, {
        body: JSON.stringify(envelope),
        headers: { "content-type": "application/json" },
        method: "POST",
      });

      if (!response.ok) {
        throw new Error(
          `Telemetry collector rejected envelope with status ${String(response.status)}`,
        );
      }
    },
  };
}

function telemetryIngestUrl(collectorUrl: string): string {
  const url = new URL(collectorUrl);
  url.pathname = "/v1/telemetry";
  url.search = "";
  url.hash = "";
  return url.toString();
}
