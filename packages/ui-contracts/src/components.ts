export const buttonVariants = [
  "primary",
  "secondary",
  "ghost",
  "danger",
  "success",
  "warning",
  "destructive-outline",
] as const;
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
export const dataTableVariants = ["standard", "compact", "queue", "workload"] as const;
export const paginationVariants = ["full", "compact"] as const;
export const segmentedControlVariants = ["status", "risk", "visibility", "map"] as const;
export const chartPanelVariants = ["compact", "standard", "wide", "telemetry"] as const;
export const capacityBarVariants = ["capacity", "progress", "sla"] as const;
export const heroHeaderVariants = ["page", "shipment", "mobile"] as const;
export const metadataStripVariants = ["inline", "grid", "mobile"] as const;
export const actionCardVariants = ["default", "workflow", "danger", "success"] as const;
export const routeMapVariants = [
  "customerPreview",
  "operationsOverview",
  "shipmentDetail",
  "mobileRouteStrip",
] as const;
export const mapMarkerVariants = [
  "depot",
  "customer",
  "checkpoint",
  "driver",
  "exception",
  "completed",
  "current",
  "pending",
] as const;
export const mapLegendVariants = [
  "customer",
  "operations",
  "routeDetail",
  "mobileCompact",
] as const;
export const mapControlVariants = [
  "zoom",
  "currentLocation",
  "layers",
  "fullscreen",
  "settings",
] as const;
export const timelineVariants = [
  "customer",
  "internal",
  "audit",
  "telemetry",
  "stopProgress",
] as const;
export const workflowListVariants = [
  "stopList",
  "checkpointList",
  "auditQueue",
  "compact",
] as const;
export const workflowStepStatuses = [
  "completed",
  "current",
  "pending",
  "exception",
  "delayed",
] as const;
export const dataColumnAlignments = ["start", "center", "end"] as const;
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
export type DataTableVariant = (typeof dataTableVariants)[number];
export type PaginationVariant = (typeof paginationVariants)[number];
export type SegmentedControlVariant = (typeof segmentedControlVariants)[number];
export type ChartPanelVariant = (typeof chartPanelVariants)[number];
export type CapacityBarVariant = (typeof capacityBarVariants)[number];
export type HeroHeaderVariant = (typeof heroHeaderVariants)[number];
export type MetadataStripVariant = (typeof metadataStripVariants)[number];
export type ActionCardVariant = (typeof actionCardVariants)[number];
export type RouteMapVariant = (typeof routeMapVariants)[number];
export type MapMarkerVariant = (typeof mapMarkerVariants)[number];
export type MapLegendVariant = (typeof mapLegendVariants)[number];
export type MapControlVariant = (typeof mapControlVariants)[number];
export type TimelineVariant = (typeof timelineVariants)[number];
export type WorkflowListVariant = (typeof workflowListVariants)[number];
export type WorkflowStepStatus = (typeof workflowStepStatuses)[number];
export type DataColumnAlignment = (typeof dataColumnAlignments)[number];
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
  readonly stateMessage?: string | undefined;
  readonly variant: PanelVariant;
};

export type BadgeContract = {
  readonly state?: ComponentState | undefined;
  readonly tone: ComponentTone;
  readonly variant: BadgeVariant;
};

export type MetricTrendContract = {
  readonly direction: MetricTrendDirection;
  readonly label: string;
};

export type MetricCardContract = {
  readonly label: string;
  readonly state?: ComponentState | undefined;
  readonly tone: ComponentTone;
  readonly trend?: MetricTrendContract | undefined;
  readonly value: string;
};

export type MetricStripContract = {
  readonly state?: ComponentState | undefined;
  readonly stateMessage?: string | undefined;
};

export type RecordListContract = {
  readonly label?: string | undefined;
  readonly state?: ComponentState | undefined;
  readonly stateMessage?: string | undefined;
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

export type SegmentedControlOptionContract = {
  readonly count?: number | undefined;
  readonly disabled?: boolean | undefined;
  readonly label: string;
  readonly value: string;
};

export type DataTableColumnContract = {
  readonly align?: DataColumnAlignment | undefined;
  readonly header: string;
  readonly id: string;
};

export type DataTableRowContract = {
  readonly disabled?: boolean | undefined;
  readonly id: string;
  readonly selected?: boolean | undefined;
};

export type PaginationContract = {
  readonly page: number;
  readonly pageCount: number;
  readonly rangeLabel: string;
  readonly state?: ComponentState | undefined;
  readonly variant?: PaginationVariant | undefined;
};

export type ChartLegendItemContract = {
  readonly label: string;
  readonly tone: ComponentTone;
  readonly value?: string | undefined;
};

export type CapacityBarContract = {
  readonly label: string;
  readonly max: number;
  readonly tone?: ComponentTone | undefined;
  readonly value: number;
  readonly variant?: CapacityBarVariant | undefined;
};

export type HeroHeaderContract = {
  readonly eyebrow?: string | undefined;
  readonly subtitle?: string | undefined;
  readonly title: string;
  readonly variant?: HeroHeaderVariant | undefined;
};

export type MetadataItemContract = {
  readonly id: string;
  readonly label: string;
  readonly meta?: string | undefined;
  readonly tone?: ComponentTone | undefined;
  readonly value: string;
};

export type MetadataStripContract = {
  readonly items: readonly MetadataItemContract[];
  readonly label: string;
  readonly variant?: MetadataStripVariant | undefined;
};

export type ActionCardContract = {
  readonly description?: string | undefined;
  readonly meta?: string | undefined;
  readonly state?: ComponentState | undefined;
  readonly title: string;
  readonly tone?: ComponentTone | undefined;
  readonly variant?: ActionCardVariant | undefined;
};

export type RouteMapFrameContract = {
  readonly label: string;
  readonly state?: ComponentState | undefined;
  readonly variant?: RouteMapVariant | undefined;
};

export type MapMarkerContract = {
  readonly label: string;
  readonly meta?: string | undefined;
  readonly selected?: boolean | undefined;
  readonly tone?: ComponentTone | undefined;
  readonly variant: MapMarkerVariant;
};

export type MapLegendItemContract = {
  readonly id: string;
  readonly label: string;
  readonly marker?: MapMarkerVariant | undefined;
  readonly tone?: ComponentTone | undefined;
  readonly value?: string | undefined;
};

export type MapLegendContract = {
  readonly items: readonly MapLegendItemContract[];
  readonly label: string;
  readonly variant?: MapLegendVariant | undefined;
};

export type MapControlContract = {
  readonly active?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly icon?: string | undefined;
  readonly label: string;
  readonly variant?: MapControlVariant | undefined;
};

export type TimelineEventContract = {
  readonly durationMs?: number | undefined;
  readonly id: string;
  readonly meta?: string | undefined;
  readonly selected?: boolean | undefined;
  readonly timestamp: string;
  readonly title: string;
  readonly tone?: ComponentTone | undefined;
  readonly visibility?: string | undefined;
};

export type WorkflowStepContract = {
  readonly disabled?: boolean | undefined;
  readonly id: string;
  readonly meta?: string | undefined;
  readonly selected?: boolean | undefined;
  readonly status?: WorkflowStepStatus | undefined;
  readonly title: string;
  readonly tone?: ComponentTone | undefined;
  readonly trailing?: string | undefined;
};

export type WorkflowListContract = {
  readonly label: string;
  readonly steps: readonly WorkflowStepContract[];
  readonly variant?: WorkflowListVariant | undefined;
};
