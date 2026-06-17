import { zodResolver } from "@hookform/resolvers/zod";
import { testIds } from "@starter/core";
import { projectFormSchema, type ProjectFormValues } from "@starter/domain";
import { Button, Stack, TextInput, ValidationMessage } from "@starter/ui-web";
import { useEffect, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import styles from "./project-components.module.css";

export type ProjectFormProps = {
  readonly formError?: string | undefined;
  readonly initialValues?: ProjectFormValues;
  readonly onCancel?: () => void;
  readonly onSubmit: (values: ProjectFormValues) => Promise<void>;
  readonly pending?: boolean;
  readonly resetOnSuccessfulSubmit?: boolean;
  readonly submitLabel: string;
};

const defaultProjectFormValues: ProjectFormValues = {
  description: "",
  name: "",
};

export function ProjectForm({
  formError,
  initialValues = defaultProjectFormValues,
  onCancel,
  onSubmit,
  pending = false,
  resetOnSuccessfulSubmit = false,
  submitLabel,
}: ProjectFormProps): ReactNode {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset,
  } = useForm<ProjectFormValues>({
    defaultValues: initialValues,
    resolver: zodResolver(projectFormSchema),
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(async (values) => {
          await onSubmit(values);

          if (resetOnSuccessfulSubmit) {
            reset(defaultProjectFormValues);
          }
        })(event);
      }}
    >
      <Stack gap="md">
        <TextInput
          data-testid={testIds.projects.nameInput}
          disabled={pending}
          id="project-name"
          label="Project name"
          required
          {...(errors.name?.message === undefined ? {} : { error: errors.name.message })}
          {...register("name")}
        />
        <TextInput
          data-testid={testIds.projects.descriptionInput}
          disabled={pending}
          id="project-description"
          label="Description"
          {...(errors.description?.message === undefined
            ? {}
            : { error: errors.description.message })}
          {...register("description")}
        />
        <ValidationMessage id="project-form-error">{formError}</ValidationMessage>
        <div className={styles["formActions"]}>
          <Button data-testid={testIds.projects.submitButton} loading={pending} type="submit">
            {submitLabel}
          </Button>
          {onCancel === undefined ? null : (
            <Button disabled={pending} onClick={onCancel} type="button" variant="secondary">
              Cancel
            </Button>
          )}
        </div>
      </Stack>
    </form>
  );
}
