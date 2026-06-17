# Provisioning State Example

Generated from: `tools/cli/src/provisioning/provisioning-state.ts`
Generation method: `./scripts/provision --target staging --dry-run --json`
Verification status: Verified

Real provisioning state is local-only and ignored at `.local/generated/provisioning-state.json`.
This template-safe example documents the shape without provider IDs, account names, secrets, or raw env values.

```json
{
  "generatedAt": "2026-01-01T00:00:00.000Z",
  "target": "staging",
  "verifiedAt": null,
  "providerResources": [
    {
      "provider": "clerk",
      "target": "staging",
      "resourceDisplayName": "clerk staging",
      "status": "planned",
      "manualSteps": [
        "Create or verify Clerk staging application",
        "Enable Convex JWT template named convex"
      ],
      "envPresence": [
        { "name": "PUBLIC_CLERK_PUBLISHABLE_KEY", "present": false },
        { "name": "CLERK_SECRET_KEY", "present": false }
      ]
    }
  ]
}
```
