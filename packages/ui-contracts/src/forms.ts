export const fieldStates = ["default", "error", "success"] as const;
export const textAreaVariants = ["note", "operational", "customer"] as const;
export const selectVariants = ["inline", "form", "toolbar", "danger"] as const;
export const checkboxVariants = ["default", "confirmation"] as const;
export const formActionAlignments = ["start", "end", "stretch"] as const;

export type FieldState = (typeof fieldStates)[number];
export type TextAreaVariant = (typeof textAreaVariants)[number];
export type SelectVariant = (typeof selectVariants)[number];
export type CheckboxVariant = (typeof checkboxVariants)[number];
export type FormActionAlignment = (typeof formActionAlignments)[number];

export type FieldContract = {
  readonly id: string;
  readonly label: string;
  readonly helpText?: string;
  readonly error?: string;
  readonly state: FieldState;
  readonly required?: boolean;
};

export type SelectOptionContract = {
  readonly disabled?: boolean | undefined;
  readonly label: string;
  readonly value: string;
};

export type TextAreaContract = FieldContract & {
  readonly maxLength?: number | undefined;
  readonly variant?: TextAreaVariant | undefined;
};

export type SelectContract = FieldContract & {
  readonly options: readonly SelectOptionContract[];
  readonly value: string;
  readonly variant?: SelectVariant | undefined;
};

export type CheckboxContract = Omit<FieldContract, "state"> & {
  readonly checked: boolean;
  readonly disabled?: boolean | undefined;
  readonly indeterminate?: boolean | undefined;
  readonly variant?: CheckboxVariant | undefined;
};
