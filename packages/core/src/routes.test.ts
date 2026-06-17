import { describe, expect, it } from "vitest";
import { screenKeys } from "./routes.js";
import { testIds } from "./test-ids.js";

describe("core route and test id contracts", () => {
  it("uses stable route keys", () => {
    expect(screenKeys.appProjectsIndex).toBe("app.projects.index");
    expect(screenKeys.appProjectsDetail).toBe("app.projects.detail");
  });

  it("uses stable project test ids", () => {
    expect(testIds.projects.createButton).toBe("projects.createButton");
    expect(testIds.navigation.projectsTab).toBe("navigation.projectsTab");
    expect(testIds.profile.useTestUserBButton).toBe("profile.useTestUserBButton");
  });
});
