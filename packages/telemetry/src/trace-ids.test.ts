import { describe, expect, it } from "vitest";
import { createSessionId, createTraceId, isSessionId, isTraceId } from "./trace-ids.js";

describe("trace identifiers", () => {
  it("creates trace and session identifiers with stable prefixes", () => {
    const traceId = createTraceId();
    const sessionId = createSessionId();

    expect(traceId).toMatch(/^trace_[0-9a-f-]{36}$/u);
    expect(sessionId).toMatch(/^session_[0-9a-f-]{36}$/u);
    expect(isTraceId(traceId)).toBe(true);
    expect(isSessionId(sessionId)).toBe(true);
    expect(isTraceId(sessionId)).toBe(false);
    expect(isSessionId(traceId)).toBe(false);
  });
});
