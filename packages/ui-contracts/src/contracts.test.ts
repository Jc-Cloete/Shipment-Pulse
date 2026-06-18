import { describe, expect, it } from "vitest";
import {
  badgeVariants,
  brandLockupVariants,
  buttonSizes,
  buttonVariants,
  capacityBarVariants,
  chartPanelVariants,
  componentStates,
  componentTones,
  dataTableVariants,
  checkboxVariants,
  actionCardVariants,
  fieldStates,
  formActionAlignments,
  heroHeaderVariants,
  mapControlVariants,
  mapLegendVariants,
  mapMarkerVariants,
  metadataStripVariants,
  navigationItemVariants,
  panelVariants,
  paginationVariants,
  routeMapVariants,
  selectVariants,
  segmentedControlVariants,
  shellVariants,
  textAreaVariants,
  timelineVariants,
  workflowListVariants,
  workflowStepStatuses,
} from "./index.js";

describe("ui contracts", () => {
  it("defines button variants and sizes", () => {
    expect(buttonVariants).toEqual([
      "primary",
      "secondary",
      "ghost",
      "danger",
      "success",
      "warning",
      "destructive-outline",
    ]);
    expect(buttonSizes).toEqual(["sm", "md", "lg"]);
  });

  it("defines field states", () => {
    expect(fieldStates).toEqual(["default", "error", "success"]);
  });

  it("defines shared form control variants", () => {
    expect(textAreaVariants).toEqual(["note", "operational", "customer"]);
    expect(selectVariants).toEqual(["inline", "form", "toolbar", "danger"]);
    expect(checkboxVariants).toEqual(["default", "confirmation"]);
    expect(formActionAlignments).toEqual(["start", "end", "stretch"]);
  });

  it("defines shared operational component variants and states", () => {
    expect(componentTones).toEqual(["neutral", "primary", "info", "success", "warning", "danger"]);
    expect(componentStates).toEqual([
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
    ]);
    expect(panelVariants).toEqual(["standard", "raised", "glass", "map", "workflow"]);
    expect(badgeVariants).toEqual([
      "status",
      "severity",
      "risk",
      "priority",
      "count",
      "route",
      "environment",
    ]);
  });

  it("defines shared summary and workflow header variants", () => {
    expect(heroHeaderVariants).toEqual(["page", "shipment", "mobile"]);
    expect(metadataStripVariants).toEqual(["inline", "grid", "mobile"]);
    expect(actionCardVariants).toEqual(["default", "workflow", "danger", "success"]);
  });

  it("defines shared shell and navigation variants", () => {
    expect(shellVariants).toEqual(["customer", "admin", "driver", "local"]);
    expect(brandLockupVariants).toEqual(["horizontal", "mark", "compact"]);
    expect(navigationItemVariants).toEqual(["top", "side", "bottom"]);
  });

  it("defines data, chart, and timeline composition variants", () => {
    expect(dataTableVariants).toEqual(["standard", "compact", "queue", "workload"]);
    expect(paginationVariants).toEqual(["full", "compact"]);
    expect(segmentedControlVariants).toEqual(["status", "risk", "visibility", "map"]);
    expect(chartPanelVariants).toEqual(["compact", "standard", "wide", "telemetry"]);
    expect(capacityBarVariants).toEqual(["capacity", "progress", "sla"]);
    expect(timelineVariants).toEqual([
      "customer",
      "internal",
      "audit",
      "telemetry",
      "stopProgress",
    ]);
  });

  it("defines shared workflow list variants and step statuses", () => {
    expect(workflowListVariants).toEqual(["stopList", "checkpointList", "auditQueue", "compact"]);
    expect(workflowStepStatuses).toEqual([
      "completed",
      "current",
      "pending",
      "exception",
      "delayed",
    ]);
  });

  it("defines shared route map composition variants", () => {
    expect(routeMapVariants).toEqual([
      "customerPreview",
      "operationsOverview",
      "shipmentDetail",
      "mobileRouteStrip",
    ]);
    expect(mapMarkerVariants).toEqual([
      "depot",
      "customer",
      "checkpoint",
      "driver",
      "exception",
      "completed",
      "current",
      "pending",
    ]);
    expect(mapLegendVariants).toEqual(["customer", "operations", "routeDetail", "mobileCompact"]);
    expect(mapControlVariants).toEqual([
      "zoom",
      "currentLocation",
      "layers",
      "fullscreen",
      "settings",
    ]);
  });
});
