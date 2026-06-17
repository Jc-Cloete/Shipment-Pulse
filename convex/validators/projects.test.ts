import { describe, expect, it } from "vitest";
import {
  normalizeProjectDescription,
  normalizeProjectName,
  validateProjectPageSize,
} from "./projects.js";

describe("project validators", () => {
  it("trims valid project names", () => {
    expect(normalizeProjectName("  Launch  ")).toBe("Launch");
  });

  it("rejects empty project names", () => {
    expect(() => normalizeProjectName("   ")).toThrow("Project name is required");
  });

  it("rejects names longer than eighty characters", () => {
    expect(() => normalizeProjectName("a".repeat(81))).toThrow(
      "Project name must be 80 characters or less",
    );
  });

  it("normalizes empty optional descriptions to undefined", () => {
    expect(normalizeProjectDescription("   ")).toBeUndefined();
    expect(normalizeProjectDescription(undefined)).toBeUndefined();
  });

  it("rejects descriptions longer than five hundred characters", () => {
    expect(() => normalizeProjectDescription("a".repeat(501))).toThrow(
      "Project description must be 500 characters or less",
    );
  });

  it("requires page sizes from one to fifty", () => {
    expect(validateProjectPageSize(1)).toBe(1);
    expect(validateProjectPageSize(50)).toBe(50);
    expect(() => validateProjectPageSize(0)).toThrow("Page size must be between 1 and 50");
    expect(() => validateProjectPageSize(51)).toThrow("Page size must be between 1 and 50");
  });
});
