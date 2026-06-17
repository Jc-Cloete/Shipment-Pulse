import type { TelemetryEnvelope } from "./spans.js";

export type TelemetryAdapter = {
  readonly name: string;
  readonly send: (envelope: TelemetryEnvelope) => Promise<void>;
};

export function createNoopTelemetryAdapter(): TelemetryAdapter {
  return {
    name: "noop",
    send: async () => {},
  };
}
