export const clerkDashboardSteps = [
  "Create separate Clerk staging and production applications.",
  "Enable a Convex JWT template named convex in each application.",
  "Copy publishable keys to Vercel/EAS provider env stores.",
  "Copy issuer domain and application ID to Convex auth env.",
] as const;
