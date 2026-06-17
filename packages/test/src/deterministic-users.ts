export const deterministicUsers = {
  customer: {
    externalAuthProvider: "test",
    externalAuthId: "test-customer",
    email: "customer@example.test",
    displayName: "Riley Customer",
  },
  admin: {
    externalAuthProvider: "test",
    externalAuthId: "test-admin",
    email: "dispatcher@example.test",
    displayName: "Avery Dispatcher",
  },
  driver: {
    externalAuthProvider: "test",
    externalAuthId: "test-driver",
    email: "driver@example.test",
    displayName: "Maya Driver",
  },
} as const;
