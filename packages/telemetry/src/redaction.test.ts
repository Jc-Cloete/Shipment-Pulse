import { describe, expect, it } from "vitest";
import { assertSafeTelemetryAttributes, sanitizeTelemetryAttributes } from "./redaction.js";

describe("telemetry redaction", () => {
  it.each(["password", "token", "secret", "authorization", "cookie", "set-cookie", "clerk"])(
    "rejects blocked attribute name %s case-insensitively",
    (fieldName) => {
      expect(() => {
        assertSafeTelemetryAttributes({ [fieldName.toUpperCase()]: "unsafe" });
      }).toThrow(`Unsafe telemetry attribute: ${fieldName.toUpperCase()}`);
    },
  );

  it("returns a frozen copy of safe attributes", () => {
    const attributes = sanitizeTelemetryAttributes({
      referenceLength: 7,
      shipmentId: "shipment_123",
    });

    expect(attributes).toEqual({ referenceLength: 7, shipmentId: "shipment_123" });
    expect(Object.isFrozen(attributes)).toBe(true);
  });
});
