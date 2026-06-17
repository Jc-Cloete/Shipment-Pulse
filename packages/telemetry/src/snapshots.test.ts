import { describe, expect, it } from "vitest";
import { createProjectStateSnapshot } from "./snapshots.js";

describe("safe state snapshots", () => {
  it("stores project name length instead of raw project name", () => {
    const snapshot = createProjectStateSnapshot({
      archived: false,
      descriptionLength: 18,
      nameLength: "Project Apollo".length,
      projectId: "project_123",
    });

    expect(snapshot).toEqual({
      archived: false,
      descriptionLength: 18,
      nameLength: 14,
      projectId: "project_123",
    });
    expect(JSON.stringify(snapshot)).not.toContain("Project Apollo");
  });
});
