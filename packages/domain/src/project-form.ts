import { z } from "zod";

export const projectFormSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const projectFieldNames = ["name", "description"] as const;
export type ProjectFieldName = (typeof projectFieldNames)[number];
