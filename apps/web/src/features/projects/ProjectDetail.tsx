import { Button, EmptyState, ErrorState, LoadingState } from "@starter/ui-web";
import type { ProjectFormValues } from "@starter/domain";
import type { ReactNode } from "react";
import { ProjectForm } from "./ProjectForm.js";
import styles from "./project-components.module.css";
import type { ProjectSummary } from "./project-types.js";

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
          <Button onClick={onBack} variant="secondary">
            Back to projects
          </Button>
        }
      />
    );
  }

  return (
    <section className={styles["section"]}>
      <div className={styles["detailHeader"]}>
        <div>
          <h2 className={styles["projectTitle"]}>{project.name}</h2>
          <p className={styles["projectMeta"]}>Edit details or archive this project.</p>
        </div>
        <Button onClick={onBack} variant="secondary">
          Back
        </Button>
      </div>
      {formError === undefined ? null : (
        <ErrorState title="Project update failed" description={formError} />
      )}
      <div className={styles["panel"]}>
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
      </div>
      <div className={styles["listActions"]}>
        <Button
          loading={pendingArchive}
          onClick={() => {
            void onArchive();
          }}
          tone="danger"
          variant="secondary"
        >
          Archive project
        </Button>
      </div>
    </section>
  );
}
