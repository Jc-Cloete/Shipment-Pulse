import { copy, formatDateTime, testIds } from "@starter/core";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-web";
import type { ReactNode } from "react";
import styles from "./project-components.module.css";
import type { ProjectListState, ProjectSummary } from "./project-types.js";

export type ProjectListProps = {
  readonly canLoadMore?: boolean | undefined;
  readonly loadingMore?: boolean | undefined;
  readonly onArchive: (projectId: ProjectSummary["id"]) => Promise<void>;
  readonly onLoadMore?: () => void;
  readonly onRetry?: () => void;
  readonly pendingArchiveProjectId?: ProjectSummary["id"] | undefined;
  readonly projects: readonly ProjectSummary[];
  readonly state: ProjectListState;
};

export function ProjectList({
  canLoadMore = false,
  loadingMore = false,
  onArchive,
  onLoadMore,
  onRetry,
  pendingArchiveProjectId,
  projects,
  state,
}: ProjectListProps): ReactNode {
  if (state === "loading") {
    return (
      <LoadingState title="Loading projects" description="Fetching the latest project list." />
    );
  }

  if (state === "error") {
    return (
      <ErrorState
        title="Projects unavailable"
        description="The project list could not be loaded."
        action={
          onRetry === undefined ? undefined : (
            <Button onClick={onRetry} variant="secondary">
              Retry
            </Button>
          )
        }
      />
    );
  }

  if (state === "empty") {
    return (
      <EmptyState title={copy.projects.empty} description="Create a project to test the slice." />
    );
  }

  return (
    <Stack gap="md">
      <ul className={styles["projectList"]} data-testid={testIds.projects.list}>
        {projects.map((project) => (
          <li className={styles["projectItem"]} key={project.id}>
            <div>
              <a className={styles["projectLink"]} href={`/app/projects/${project.id}`}>
                {project.name}
              </a>
              {project.description === undefined ? null : (
                <p className={styles["projectDescription"]}>{project.description}</p>
              )}
              <p className={styles["projectMeta"]}>Updated {formatDateTime(project.updatedAt)}</p>
            </div>
            <Button
              data-testid={testIds.projects.archiveButton}
              loading={pendingArchiveProjectId === project.id}
              onClick={() => {
                void onArchive(project.id);
              }}
              size="sm"
              tone="danger"
              variant="secondary"
            >
              Archive
            </Button>
          </li>
        ))}
      </ul>
      {canLoadMore && onLoadMore !== undefined ? (
        <div className={styles["listActions"]}>
          <Button
            data-testid={testIds.projects.loadMoreButton}
            loading={loadingMore}
            onClick={onLoadMore}
            variant="secondary"
          >
            Load more
          </Button>
        </div>
      ) : null}
    </Stack>
  );
}
