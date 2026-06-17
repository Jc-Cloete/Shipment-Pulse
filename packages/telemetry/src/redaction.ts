import type { TelemetryAttributeValue } from "./events.js";

const blockedAttributeNames = new Set([
  "authorization",
  "clerk",
  "cookie",
  "password",
  "secret",
  "set-cookie",
  "token",
]);

export function assertSafeTelemetryAttributes(
  attributes: Record<string, TelemetryAttributeValue>,
): void {
  for (const key of Object.keys(attributes)) {
    if (blockedAttributeNames.has(key.toLowerCase())) {
      throw new Error(`Unsafe telemetry attribute: ${key}`);
    }
  }
}

export function sanitizeTelemetryAttributes(
  attributes: Record<string, TelemetryAttributeValue>,
): Readonly<Record<string, TelemetryAttributeValue>> {
  assertSafeTelemetryAttributes(attributes);
  return Object.freeze({ ...attributes });
}
