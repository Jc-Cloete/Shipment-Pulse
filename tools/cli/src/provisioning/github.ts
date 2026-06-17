export const githubProvisioningCommands = [
  "gh auth status",
  "gh secret set CONVEX_DEPLOY_KEY_STAGING",
  "gh secret set CONVEX_DEPLOY_KEY_PRODUCTION",
  "gh secret set VERCEL_TOKEN",
  "gh secret set VERCEL_ORG_ID",
  "gh secret set VERCEL_PROJECT_ID",
] as const;
