import { copy, formatDateTime, testIds } from "@starter/core";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import type { ProjectListState, ProjectSummary } from "./project-types";

export type ProjectListProps = {
  readonly canLoadMore?: boolean | undefined;
  readonly loadingMore?: boolean | undefined;
  readonly onArchive: (projectId: ProjectSummary["id"]) => Promise<void>;
  readonly onLoadMore?: (() => void) | undefined;
  readonly onOpenProject: (projectId: ProjectSummary["id"]) => void;
  readonly onRetry?: (() => void) | undefined;
  readonly pendingArchiveProjectId?: ProjectSummary["id"] | undefined;
  readonly projects: readonly ProjectSummary[];
  readonly state: ProjectListState;
};

export function ProjectList({
  canLoadMore = false,
  loadingMore = false,
  onArchive,
  onLoadMore,
  onOpenProject,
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
            <Button onPress={onRetry} variant="secondary">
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
      <View testID={testIds.projects.list}>
        {projects.map((project) => (
          <View key={project.id}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onOpenProject(project.id);
              }}
            >
              <Text>{project.name}</Text>
              {project.description === undefined ? null : <Text>{project.description}</Text>}
              <Text>Updated {formatDateTime(project.updatedAt)}</Text>
            </Pressable>
            <Button
              loading={pendingArchiveProjectId === project.id}
              onPress={() => {
                void onArchive(project.id);
              }}
              testID={testIds.projects.archiveButton}
              tone="danger"
              variant="secondary"
            >
              Archive
            </Button>
          </View>
        ))}
      </View>
      {canLoadMore && onLoadMore !== undefined ? (
        <Button
          loading={loadingMore}
          onPress={onLoadMore}
          testID={testIds.projects.loadMoreButton}
          variant="secondary"
        >
          Load more
        </Button>
      ) : null}
    </Stack>
  );
}
