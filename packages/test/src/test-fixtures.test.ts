import { describe, expect, it } from "vitest";
import { deterministicUsers, fixedTestClock, fixedTestTimestampMs } from "./index.js";

describe("test fixtures", () => {
  it("provides stable deterministic users", () => {
    expect(deterministicUsers.userA.email).toBe("test-user-a@example.test");
  });

  it("provides a fixed clock", () => {
    expect(fixedTestClock.now()).toBe(fixedTestTimestampMs);
  });
});
