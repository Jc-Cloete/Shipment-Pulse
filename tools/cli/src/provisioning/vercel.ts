export const vercelProvisioningCommands = [
  "pnpm exec vercel link",
  "pnpm exec vercel env add",
  "pnpm exec vercel pull --environment=preview",
] as const;
