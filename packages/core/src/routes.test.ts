import { describe, expect, it } from "vitest";
import { screenKeys } from "./routes.js";
import { testIds } from "./test-ids.js";

describe("core route and test id contracts", () => {
  it("uses stable route keys", () => {
    expect(screenKeys.publicDocs).toBe("public.docs");
    expect(screenKeys.appShipmentsIndex).toBe("app.shipments.index");
    expect(screenKeys.appShipmentsDetail).toBe("app.shipments.detail");
    expect(screenKeys.appAdminOperations).toBe("app.admin.operations");
    expect(screenKeys.appAdminShipmentConsole).toBe("app.admin.shipmentConsole");
    expect(screenKeys.appDriverToday).toBe("app.driver.today");
    expect(screenKeys.appDriverShipmentDetail).toBe("app.driver.shipmentDetail");
  });

  it("uses stable shipment test ids", () => {
    expect(testIds.shipments.createButton).toBe("shipments.createButton");
    expect(testIds.shipments.map).toBe("shipments.map");
    expect(testIds.adminOperations.exceptionQueue).toBe("adminOperations.exceptionQueue");
    expect(testIds.driver.todayList).toBe("driver.todayList");
    expect(testIds.profile.useTestUserBButton).toBe("profile.useTestUserBButton");
  });
});
