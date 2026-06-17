import type { ProjectFormValues } from "@starter/domain";
import { testIds } from "@starter/core";
import { Button, EmptyState, ErrorState, LoadingState, Stack } from "@starter/ui-mobile";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { ProjectForm } from "./ProjectForm";
import type { ProjectSummary } from "./project-types";

export type ProjectDetailProps = {
  readonly formError?: string | undefined;
  readonly onArchive: () => Promise<void>;
  readonly onBack: () => void;
  readonly onSubmit: (values: ProjectFormValues) => Promise<void>;
  readonly pendingArchive?: boolean | undefined;
  readonly pendingSave?: boolean | undefined;
  readonly project: ProjectSummary | null | undefined;
};

export function ProjectDetail({
  formError,
  onArchive,
  onBack,
  onSubmit,
  pendingArchive = false,
  pendingSave = false,
  project,
}: ProjectDetailProps): ReactNode {
  if (project === undefined) {
    return <LoadingState title="Loading project" description="Fetching the project detail." />;
  }

  if (project === null) {
    return (
      <EmptyState
        title="Project not found"
        description="The project may be archived or owned by another user."
        action={
          <Button onPress={onBack} variant="secondary">
            Back to projects
          </Button>
        }
      />
    );
  }

  return (
    <Stack gap="lg">
      <View>
        <Text>{project.name}</Text>
        <Text>Edit details or archive this project.</Text>
      </View>
      <Button onPress={onBack} variant="secondary">
        Back
      </Button>
      {formError === undefined ? null : (
        <ErrorState title="Project update failed" description={formError} />
      )}
      <ProjectForm
        formError={formError}
        initialValues={{
          description: project.description ?? "",
          name: project.name,
        }}
        onSubmit={onSubmit}
        pending={pendingSave}
        submitLabel="Save project"
      />
      <Button
        loading={pendingArchive}
        onPress={() => {
          void onArchive();
        }}
        testID={testIds.projects.archiveButton}
        tone="danger"
        variant="secondary"
      >
        Archive project
      </Button>
    </Stack>
  );
}
