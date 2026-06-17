import type { ProjectFormValues } from "@starter/domain";

export function projectWriteArgs(values: ProjectFormValues): {
  readonly description?: string | undefined;
  readonly name: string;
} {
  return {
    ...(values.description === undefined || values.description.length === 0
      ? {}
      : { description: values.description }),
    name: values.name,
  };
}
