import { toSafeErrorMessage } from "@starter/core";
import type { ProjectFormValues } from "@starter/domain";
import { createProjectStateSnapshot } from "@starter/telemetry";
import { Container, Screen } from "@starter/ui-mobile";
import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { mobileApi, type ProjectDoc, type ProjectId } from "../../convex/api";
import { useMobileTelemetry } from "../../telemetry/mobile-telemetry";
import { useTheme } from "../../theme/ThemeProvider";
import { ProjectDetail } from "./ProjectDetail";
import { projectWriteArgs } from "./project-args";
import type { ProjectSummary } from "./project-types";

export function ProjectDetailScreen(): ReactNode {
  const telemetry = useMobileTelemetry();
  const router = useRouter();
  const params = useLocalSearchParams<{ readonly projectId: string }>();
  const projectId = params.projectId as ProjectId;
  const routeOrScreen = `/projects/${projectId}`;
  const { resolvedMode } = useTheme();
  const project = useQuery(mobileApi.projects.get, { projectId });
  const updateProject = useMutation(mobileApi.projects.update);
  const archiveProject = useMutation(mobileApi.projects.archive);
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
    <Screen mode={resolvedMode}>
      <Container>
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
              router.replace("/(app)/projects");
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
            router.replace("/(app)/projects");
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
      </Container>
    </Screen>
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
