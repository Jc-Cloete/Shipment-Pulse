import { describe, expect, it } from "vitest";
import {
  recordAuthBootstrapCompleted,
  recordAuthBootstrapStarted,
  recordMutationFailed,
  recordProjectArchived,
  recordProjectCreated,
  recordProjectListLoaded,
  recordProjectUpdated,
  recordRouteViewed,
  recordUiErrorShown,
  type TelemetryContext,
} from "./index.js";

const context: TelemetryContext = {
  appVersion: "0.0.0",
  environment: "local",
  gitSha: "local",
  operationName: "projects.create",
  platform: "web",
  routeOrScreen: "app.projects.index",
  sessionId: "session_00000000-0000-4000-8000-000000000000",
  startedAtMs: 1,
  traceId: "trace_00000000-0000-4000-8000-000000000000",
};

describe("typed telemetry event builders", () => {
  it("builds project events with safe derived fields", () => {
    const created = recordProjectCreated({
      context,
      nameLength: 12,
      projectId: "project_123",
      source: "project-form",
      timestampMs: 2,
    });
    const updated = recordProjectUpdated({
      context,
      nameLength: 14,
      projectId: "project_123",
      source: "project-detail",
      timestampMs: 3,
    });
    const archived = recordProjectArchived({
      context,
      projectId: "project_123",
      source: "project-list",
      timestampMs: 4,
    });

    expect(created).toMatchObject({
      attributes: { nameLength: 12, projectId: "project_123", source: "project-form" },
      name: "project.created",
      status: "ok",
    });
    expect(updated.attributes).toEqual({
      nameLength: 14,
      projectId: "project_123",
      source: "project-detail",
    });
    expect(archived.attributes).toEqual({ projectId: "project_123", source: "project-list" });
    expect(JSON.stringify(created)).not.toContain("Project Apollo");
  });

  it("builds route, auth, list, mutation failure, and UI error events", () => {
    expect(
      recordRouteViewed({ context, routeOrScreen: "app.profile", timestampMs: 5 }),
    ).toMatchObject({
      attributes: { routeOrScreen: "app.profile" },
      name: "route.viewed",
    });
    expect(recordAuthBootstrapStarted({ context, timestampMs: 6 }).name).toBe(
      "auth.bootstrap.started",
    );
    expect(
      recordAuthBootstrapCompleted({
        context,
        internalUserId: "user_123",
        timestampMs: 7,
      }).attributes,
    ).toEqual({ internalUserId: "user_123" });
    expect(
      recordProjectListLoaded({
        context,
        projectCount: 2,
        source: "projects-index",
        timestampMs: 8,
      }).attributes,
    ).toEqual({ projectCount: 2, source: "projects-index" });
    expect(
      recordMutationFailed({
        code: "ownership_denied",
        context,
        mutationName: "projects.archive",
        safeMessage: "Project not found",
        timestampMs: 9,
      }),
    ).toMatchObject({
      attributes: {
        code: "ownership_denied",
        mutationName: "projects.archive",
        safeMessage: "Project not found",
      },
      name: "mutation.failed",
      status: "error",
    });
    expect(
      recordUiErrorShown({
        context,
        errorName: "Projects unavailable",
        surface: "project-list",
        timestampMs: 10,
      }).attributes,
    ).toEqual({ errorName: "Projects unavailable", surface: "project-list" });
  });
});
