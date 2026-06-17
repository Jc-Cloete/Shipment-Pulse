import { zodResolver } from "@hookform/resolvers/zod";
import { testIds } from "@starter/core";
import { projectFormSchema, type ProjectFormValues } from "@starter/domain";
import { Button, Stack, TextInput, ValidationMessage } from "@starter/ui-mobile";
import { useEffect, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

export type ProjectFormProps = {
  readonly formError?: string | undefined;
  readonly initialValues?: ProjectFormValues | undefined;
  readonly onCancel?: (() => void) | undefined;
  readonly onSubmit: (values: ProjectFormValues) => Promise<void>;
  readonly pending?: boolean | undefined;
  readonly resetOnSuccessfulSubmit?: boolean | undefined;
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
    control,
    formState: { errors },
    handleSubmit,
    reset,
  } = useForm<ProjectFormValues>({
    defaultValues: initialValues,
    resolver: zodResolver(projectFormSchema),
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  return (
    <Stack gap="md">
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextInput
            editable={!pending}
            id="project-name"
            label="Project name"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            required
            testID={testIds.projects.nameInput}
            value={field.value}
            {...(errors.name?.message === undefined ? {} : { error: errors.name.message })}
          />
        )}
      />
      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <TextInput
            editable={!pending}
            id="project-description"
            label="Description"
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            testID={testIds.projects.descriptionInput}
            value={field.value ?? ""}
            {...(errors.description?.message === undefined
              ? {}
              : { error: errors.description.message })}
          />
        )}
      />
      <ValidationMessage>{formError}</ValidationMessage>
      <View>
        <Button
          loading={pending}
          onPress={() => {
            void handleSubmit(async (values) => {
              await onSubmit(values);

              if (resetOnSuccessfulSubmit) {
                reset(defaultProjectFormValues);
              }
            })();
          }}
          testID={testIds.projects.submitButton}
        >
          {submitLabel}
        </Button>
        {onCancel === undefined ? null : (
          <Button disabled={pending} onPress={onCancel} variant="secondary">
            Cancel
          </Button>
        )}
      </View>
    </Stack>
  );
}
