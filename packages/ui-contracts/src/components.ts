export const buttonVariants = ["primary", "secondary", "ghost", "danger", "success"] as const;
export const buttonSizes = ["sm", "md", "lg"] as const;
export const componentTones = [
  "neutral",
  "primary",
  "info",
  "success",
  "warning",
  "danger",
] as const;
export const componentStates = [
  "default",
  "loading",
  "empty",
  "error",
  "disabled",
  "pending",
  "selected",
  "live",
  "stale",
  "success",
  "danger",
] as const;
export const panelVariants = ["standard", "raised", "glass", "map", "workflow"] as const;
export const shellVariants = ["customer", "admin", "driver", "local"] as const;
export const brandLockupVariants = ["horizontal", "mark", "compact"] as const;
export const navigationItemVariants = ["top", "side", "bottom"] as const;
export const badgeVariants = [
  "status",
  "severity",
  "risk",
  "priority",
  "count",
  "route",
  "environment",
] as const;
export const metricTrendDirections = ["up", "down", "flat"] as const;

export type ButtonVariant = (typeof buttonVariants)[number];
export type ButtonSize = (typeof buttonSizes)[number];
export type ComponentTone = (typeof componentTones)[number];
export type ComponentState = (typeof componentStates)[number];
export type PanelVariant = (typeof panelVariants)[number];
export type ShellVariant = (typeof shellVariants)[number];
export type BrandLockupVariant = (typeof brandLockupVariants)[number];
export type NavigationItemVariant = (typeof navigationItemVariants)[number];
export type BadgeVariant = (typeof badgeVariants)[number];
export type MetricTrendDirection = (typeof metricTrendDirections)[number];

export type ButtonContract = {
  readonly variant: ButtonVariant;
  readonly size: ButtonSize;
  readonly tone: ComponentTone;
  readonly disabled?: boolean;
  readonly loading?: boolean;
};

export type PanelContract = {
  readonly state?: ComponentState | undefined;
  readonly variant: PanelVariant;
};

export type BadgeContract = {
  readonly tone: ComponentTone;
  readonly variant: BadgeVariant;
};

export type MetricTrendContract = {
  readonly direction: MetricTrendDirection;
  readonly label: string;
};

export type MetricCardContract = {
  readonly label: string;
  readonly tone: ComponentTone;
  readonly trend?: MetricTrendContract | undefined;
  readonly value: string;
};

export type BrandLockupContract = {
  readonly name: string;
  readonly variant: BrandLockupVariant;
};

export type NavigationItemContract = {
  readonly active?: boolean | undefined;
  readonly badge?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly icon?: string | undefined;
  readonly id: string;
  readonly label: string;
  readonly variant?: NavigationItemVariant | undefined;
};
