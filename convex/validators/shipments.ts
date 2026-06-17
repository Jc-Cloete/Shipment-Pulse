import { v } from "convex/values";

export const shipmentIdArgsValidator = {
  shipmentId: v.id("shipments"),
};

export const shipmentPaginationArgsValidator = {
  cursor: v.optional(v.string()),
  numItems: v.number(),
};

export function validateShipmentPageSize(numItems: number): number {
  if (!Number.isInteger(numItems) || numItems < 1 || numItems > 50) {
    throw new Error("Page size must be between 1 and 50");
  }

  return numItems;
}

export function normalizeShipmentLabel(value: string, label: string, maxLength = 120): string {
  const normalizedValue = value.trim();

  if (normalizedValue.length === 0) {
    throw new Error(`${label} is required`);
  }

  if (normalizedValue.length > maxLength) {
    throw new Error(`${label} must be ${String(maxLength)} characters or less`);
  }

  return normalizedValue;
}
