import { copy, toSafeErrorMessage } from "@starter/core";
import type { ProjectFormValues } from "@starter/domain";
import { createProjectStateSnapshot } from "@starter/telemetry";
import { Container, ErrorState, Screen, Stack } from "@starter/ui-mobile";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Text } from "react-native";
import { mobileApi, type ProjectDoc, type ProjectId } from "../../convex/api";
import { useMobileTelemetry } from "../../telemetry/mobile-telemetry";
import { useTheme } from "../../theme/ThemeProvider";
import { ProjectForm } from "./ProjectForm";
import { ProjectList } from "./ProjectList";
import { projectWriteArgs } from "./project-args";
import type { ProjectSummary } from "./project-types";

const initialProjectPageSize = 10;
const maxProjectPageSize = 50;
const routeOrScreen = "/projects";

export function ProjectListScreen(): ReactNode {
  const telemetry = useMobileTelemetry();
  const router = useRouter();
  const { resolvedMode } = useTheme();
  const [pageSize, setPageSize] = useState(initialProjectPageSize);
  const [createPending, setCreatePending] = useState(false);
  const [archivePendingProjectId, setArchivePendingProjectId] = useState<ProjectId>();
  const [formError, setFormError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const projectPage = useQuery(mobileApi.projects.list, { numItems: pageSize });
  const createProject = useMutation(mobileApi.projects.create);
  const archiveProject = useMutation(mobileApi.projects.archive);
  const projects = useMemo(() => {
    return projectPage?.page.map(projectDocToSummary) ?? [];
  }, [projectPage?.page]);
  const listState =
    projectPage === undefined ? "loading" : projects.length === 0 ? "empty" : "ready";

  useEffect(() => {
    telemetry.recordEvent({
      attributes: { routeOrScreen },
      name: "route.viewed",
      operationName: "projects.index",
      routeOrScreen,
    });
  }, [telemetry]);

  useEffect(() => {
    if (projectPage === undefined) {
      return;
    }

    telemetry.recordEvent({
      attributes: { projectCount: projects.length, source: "projects-index" },
      name: "project.list.loaded",
      operationName: "projects.list",
      routeOrScreen,
    });
  }, [projectPage, projects.length, telemetry]);

  return (
    <Screen mode={resolvedMode}>
      <Container>
        <Stack gap="lg">
          <Text>{copy.projects.title}</Text>
          <Text>Convex live queries keep this list current for the signed-in user.</Text>
          <ProjectForm
            formError={formError}
            onSubmit={async (values: ProjectFormValues) => {
              setCreatePending(true);
              setFormError(undefined);
              telemetry.recordEvent({
                attributes: { nameLength: values.name.length, source: "project-form" },
                name: "project.create.attempted",
                operationName: "projects.create",
                routeOrScreen,
              });

              try {
                const projectId = await createProject(projectWriteArgs(values));
                telemetry.recordEvent({
                  attributes: {
                    nameLength: values.name.length,
                    projectId,
                    source: "project-form",
                  },
                  name: "project.created",
                  operationName: "projects.create",
                  routeOrScreen,
                  snapshots: [projectValuesToSnapshot(projectId, values, false)],
                });
              } catch (error) {
                const safeMessage = toSafeErrorMessage(error);
                setFormError(safeMessage);
                telemetry.recordEvent({
                  attributes: { safeMessage, source: "project-form" },
                  name: "project.create.failed",
                  operationName: "projects.create",
                  routeOrScreen,
                  status: "error",
                });
              } finally {
                setCreatePending(false);
              }
            }}
            pending={createPending}
            resetOnSuccessfulSubmit
            submitLabel="Create project"
          />
          {listError === undefined ? null : (
            <ErrorState title="Project action failed" description={listError} />
          )}
          <ProjectList
            canLoadMore={
              projectPage !== undefined && !projectPage.isDone && pageSize < maxProjectPageSize
            }
            onArchive={async (projectId) => {
              setArchivePendingProjectId(projectId);
              setListError(undefined);
              telemetry.recordEvent({
                attributes: { projectId, source: "project-list" },
                name: "project.archive.attempted",
                operationName: "projects.archive",
                routeOrScreen,
              });

              try {
                await archiveProject({ projectId });
                telemetry.recordEvent({
                  attributes: { projectId, source: "project-list" },
                  name: "project.archived",
                  operationName: "projects.archive",
                  routeOrScreen,
                  snapshots: projectSummaryToSnapshots(projects, projectId, true),
                });
              } catch (error) {
                const safeMessage = toSafeErrorMessage(error);
                setListError(safeMessage);
                telemetry.recordEvent({
                  attributes: { projectId, safeMessage, source: "project-list" },
                  name: "project.archive.failed",
                  operationName: "projects.archive",
                  routeOrScreen,
                  status: "error",
                });
              } finally {
                setArchivePendingProjectId(undefined);
              }
            }}
            onLoadMore={() => {
              setPageSize((currentPageSize) =>
                Math.min(maxProjectPageSize, currentPageSize + initialProjectPageSize),
              );
            }}
            onOpenProject={(projectId) => {
              router.push(`/(app)/projects/${projectId}`);
            }}
            pendingArchiveProjectId={archivePendingProjectId}
            projects={projects}
            state={listError === undefined ? listState : "error"}
          />
        </Stack>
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
  projects: readonly ProjectSummary[],
  projectId: ProjectId,
  archived: boolean,
): readonly ReturnType<typeof createProjectStateSnapshot>[] {
  const project = projects.find((candidate) => candidate.id === projectId);

  if (project === undefined) {
    return [];
  }

  return [
    createProjectStateSnapshot({
      archived,
      ...(project.description === undefined || project.description.length === 0
        ? {}
        : { descriptionLength: project.description.length }),
      nameLength: project.name.length,
      projectId,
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
