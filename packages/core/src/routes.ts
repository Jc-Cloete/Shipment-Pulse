export const screenKeys = {
  publicDocs: "public.docs",
  authSignIn: "auth.signIn",
  authSignUp: "auth.signUp",
  appHome: "app.home",
  appAdminOperations: "app.admin.operations",
  appAdminShipmentConsole: "app.admin.shipmentConsole",
  appDriverShipmentDetail: "app.driver.shipmentDetail",
  appDriverToday: "app.driver.today",
  appShipmentsIndex: "app.shipments.index",
  appShipmentsDetail: "app.shipments.detail",
  appProfile: "app.profile",
} as const;

export type ScreenKey = (typeof screenKeys)[keyof typeof screenKeys];
