import { copy, toSafeErrorMessage } from "@starter/core";
import type { ProjectFormValues } from "@starter/domain";
import { createProjectStateSnapshot } from "@starter/telemetry";
import { ErrorState } from "@starter/ui-web";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { type ProjectDoc, type ProjectId, webApi } from "../../../convex/api.js";
import { ProjectForm, ProjectList, type ProjectSummary } from "../../../features/projects/index.js";
import { useWebTelemetry } from "../../../telemetry/web-telemetry.js";
import styles from "../../route-styles.module.css";

const initialProjectPageSize = 10;
const maxProjectPageSize = 50;
const routeOrScreen = "/app/projects";

export function ProjectsIndexRoute(): ReactNode {
  const telemetry = useWebTelemetry();
  const [pageSize, setPageSize] = useState(initialProjectPageSize);
  const [createPending, setCreatePending] = useState(false);
  const [archivePendingProjectId, setArchivePendingProjectId] = useState<ProjectId>();
  const [formError, setFormError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const projectPage = useQuery(webApi.projects.list, { numItems: pageSize });
  const createProject = useMutation(webApi.projects.create);
  const archiveProject = useMutation(webApi.projects.archive);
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
    <section className={styles["projectRoute"]}>
      <div>
        <h2>{copy.projects.title}</h2>
        <p className={styles["muted"]}>
          Convex live queries keep this list current for the signed-in user.
        </p>
      </div>
      <div className={styles["diagnostics"]}>
        <h3>Create project</h3>
        <ProjectForm
          formError={formError}
          onSubmit={async (values) => {
            setCreatePending(true);
            setFormError(undefined);
            telemetry.recordEvent({
              attributes: {
                nameLength: values.name.length,
                source: "project-form",
              },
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
                attributes: {
                  safeMessage,
                  source: "project-form",
                },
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
      </div>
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
              attributes: {
                projectId,
                safeMessage,
                source: "project-list",
              },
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
        pendingArchiveProjectId={archivePendingProjectId}
        projects={projects}
        state={listError === undefined ? listState : "error"}
      />
    </section>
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

function projectWriteArgs(values: ProjectFormValues): {
  readonly description?: string;
  readonly name: string;
} {
  return {
    ...(values.description === undefined ? {} : { description: values.description }),
    name: values.name,
  };
}
