import { describe, expect, it } from "vitest";
import {
  shipmentCreateFormSchema,
  shipmentExceptionKinds,
  shipmentStatuses,
  type ShipmentStatus,
} from "./shipments.js";

describe("shipment domain contracts", () => {
  it("exposes the v0 shipment statuses in workflow order", () => {
    expect(shipmentStatuses).toEqual([
      "draft",
      "booked",
      "assigned",
      "in_transit",
      "delayed",
      "exception",
      "delivered",
      "archived",
    ] satisfies readonly ShipmentStatus[]);
  });

  it("normalizes safe customer create form values", () => {
    const result = shipmentCreateFormSchema.parse({
      contactReference: " PO-1942 ",
      deliveryWindowEnd: "2026-06-19T15:00:00.000Z",
      deliveryWindowStart: "2026-06-19T09:00:00.000Z",
      destinationName: "Stellenbosch Store",
      originName: "Cape Town Demo Depot",
      priority: "expedited",
    });

    expect(result).toMatchObject({
      contactReference: "PO-1942",
      destinationName: "Stellenbosch Store",
      originName: "Cape Town Demo Depot",
      priority: "expedited",
    });
  });

  it("keeps exception kinds aligned with the product spec", () => {
    expect(shipmentExceptionKinds).toContain("temperature_alert");
    expect(shipmentExceptionKinds).toContain("proof_of_delivery_issue");
  });
});
