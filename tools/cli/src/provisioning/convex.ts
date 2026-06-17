export const convexProvisioningCommands = [
  "convex deployment select local",
  "convex deployment create staging --type prod --select",
  "convex deployment token create github-staging --deployment staging",
  "convex deployment token create github-production --prod",
] as const;
