import { describe, expect, it } from "vitest";
import { projectFormSchema } from "./project-form.js";

describe("projectFormSchema", () => {
  it("accepts a valid project", () => {
    expect(projectFormSchema.parse({ name: "Launch", description: "Build the app" })).toEqual({
      name: "Launch",
      description: "Build the app",
    });
  });

  it("rejects an empty name", () => {
    expect(() => projectFormSchema.parse({ name: "" })).toThrow();
  });
});
