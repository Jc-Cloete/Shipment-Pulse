import { describe, expect, it } from "vitest";
import { deterministicUsers, fixedTestClock, fixedTestTimestampMs } from "./index.js";

describe("test fixtures", () => {
  it("provides stable deterministic users", () => {
    expect(deterministicUsers.customer.email).toBe("customer@example.test");
    expect(deterministicUsers.customer.externalAuthId).toBe("test-customer");
    expect(deterministicUsers.admin.email).toBe("dispatcher@example.test");
    expect(deterministicUsers.admin.externalAuthId).toBe("test-admin");
    expect(deterministicUsers.driver.email).toBe("driver@example.test");
    expect(deterministicUsers.driver.externalAuthId).toBe("test-driver");
  });

  it("provides a fixed clock", () => {
    expect(fixedTestClock.now()).toBe(fixedTestTimestampMs);
  });
});
