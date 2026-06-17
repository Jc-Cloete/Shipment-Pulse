export const fieldStates = ["default", "error", "success"] as const;
export type FieldState = (typeof fieldStates)[number];

export type FieldContract = {
  readonly id: string;
  readonly label: string;
  readonly helpText?: string;
  readonly error?: string;
  readonly state: FieldState;
  readonly required?: boolean;
};
