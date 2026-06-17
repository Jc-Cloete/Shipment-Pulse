import { toSafeErrorMessage } from "@starter/core";
import type { ProjectFormValues } from "@starter/domain";
import { createProjectStateSnapshot } from "@starter/telemetry";
import { useNavigate, useParams } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { type ProjectDoc, type ProjectId, webApi } from "../../../convex/api.js";
import { ProjectDetail, type ProjectSummary } from "../../../features/projects/index.js";
import { useWebTelemetry } from "../../../telemetry/web-telemetry.js";

export function ProjectDetailRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const params = useParams({ strict: false });
  const projectId = params["projectId"] as ProjectId;
  const routeOrScreen = `/app/projects/${projectId}`;
  const navigate = useNavigate();
  const project = useQuery(webApi.projects.get, { projectId });
  const updateProject = useMutation(webApi.projects.update);
  const archiveProject = useMutation(webApi.projects.archive);
  const [savePending, setSavePending] = useState(false);
  const [archivePending, setArchivePending] = useState(false);
  const [formError, setFormError] = useState<string>();
  const projectSummary = useMemo(() => {
    return project === undefined || project === null ? project : projectDocToSummary(project);
  }, [project]);

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "projects.detail",
      routeOrScreen,
    });
  }, [routeOrScreen, telemetry]);

  return (
    <ProjectDetail
      formError={formError}
      onArchive={async () => {
        setArchivePending(true);
        setFormError(undefined);
        telemetry.recordEvent({
          attributes: { projectId, source: "project-detail" },
          name: "project.archive.attempted",
          operationName: "projects.archive",
          routeOrScreen,
        });

        try {
          await archiveProject({ projectId });
          telemetry.recordEvent({
            attributes: { projectId, source: "project-detail" },
            name: "project.archived",
            operationName: "projects.archive",
            routeOrScreen,
            snapshots: projectSummaryToSnapshots(projectSummary, true),
          });
          void navigate({ to: "/app/projects" });
        } catch (error) {
          const safeMessage = toSafeErrorMessage(error);
          setFormError(safeMessage);
          telemetry.recordEvent({
            attributes: { projectId, safeMessage, source: "project-detail" },
            name: "project.archive.failed",
            operationName: "projects.archive",
            routeOrScreen,
            status: "error",
          });
        } finally {
          setArchivePending(false);
        }
      }}
      onBack={() => {
        void navigate({ to: "/app/projects" });
      }}
      onSubmit={async (values: ProjectFormValues) => {
        setSavePending(true);
        setFormError(undefined);
        telemetry.recordEvent({
          attributes: { nameLength: values.name.length, projectId, source: "project-detail" },
          name: "project.update.attempted",
          operationName: "projects.update",
          routeOrScreen,
        });

        try {
          await updateProject({ projectId, ...projectWriteArgs(values) });
          telemetry.recordEvent({
            attributes: { nameLength: values.name.length, projectId, source: "project-detail" },
            name: "project.updated",
            operationName: "projects.update",
            routeOrScreen,
            snapshots: [projectValuesToSnapshot(projectId, values, false)],
          });
        } catch (error) {
          const safeMessage = toSafeErrorMessage(error);
          setFormError(safeMessage);
          telemetry.recordEvent({
            attributes: { projectId, safeMessage, source: "project-detail" },
            name: "project.update.failed",
            operationName: "projects.update",
            routeOrScreen,
            status: "error",
          });
        } finally {
          setSavePending(false);
        }
      }}
      pendingArchive={archivePending}
      pendingSave={savePending}
      project={projectSummary}
    />
  );
}

function projectValuesToSnapshot(
  projectId: string,
  values: ProjectFormValues,
  archived: boolean,
): ReturnType<typeof createProjectStateSnapshot> {
  return createProjectStateSnapshot({
    archived,
    ...(values.description === undefined || values.description.length === 0
      ? {}
      : { descriptionLength: values.description.length }),
    nameLength: values.name.length,
    projectId,
  });
}

function projectSummaryToSnapshots(
  project: ProjectSummary | null | undefined,
  archived: boolean,
): readonly ReturnType<typeof createProjectStateSnapshot>[] {
  if (project === undefined || project === null) {
    return [];
  }

  return [
    createProjectStateSnapshot({
      archived,
      ...(project.description === undefined || project.description.length === 0
        ? {}
        : { descriptionLength: project.description.length }),
      nameLength: project.name.length,
      projectId: project.id,
    }),
  ];
}

function projectDocToSummary(project: ProjectDoc): ProjectSummary {
  return {
    ...(project.description === undefined ? {} : { description: project.description }),
    id: project._id,
    name: project.name,
    updatedAt: project.updatedAt,
  };
}

function projectWriteArgs(values: ProjectFormValues): {
  readonly description?: string;
  readonly name: string;
} {
  return {
    ...(values.description === undefined ? {} : { description: values.description }),
    name: values.name,
  };
}
