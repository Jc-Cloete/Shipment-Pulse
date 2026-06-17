export const buttonVariants = ["primary", "secondary", "ghost"] as const;
export const buttonSizes = ["sm", "md", "lg"] as const;
export const componentTones = ["neutral", "danger"] as const;

export type ButtonVariant = (typeof buttonVariants)[number];
export type ButtonSize = (typeof buttonSizes)[number];
export type ComponentTone = (typeof componentTones)[number];

export type ButtonContract = {
  readonly variant: ButtonVariant;
  readonly size: ButtonSize;
  readonly tone: ComponentTone;
  readonly disabled?: boolean;
  readonly loading?: boolean;
};
