export const easProvisioningCommands = [
  "pnpm exec eas init",
  "pnpm exec eas project:info",
  "pnpm exec eas build --local --platform ios --profile development",
  "pnpm exec eas build --local --platform android --profile development",
] as const;
