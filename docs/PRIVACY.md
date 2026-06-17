# Privacy

Status: Phase 7 telemetry privacy baseline
Last reviewed: 2026-06-15

Privacy guidance is engineering-focused. Telemetry must use typed event builders and explicit redaction rules.

Current web storage is limited to non-sensitive UI preferences through `apps/web/src/storage/web-storage.ts`. Auth/session storage remains owned by Clerk, and app code must not store tokens, profile caches, domain records, or telemetry payloads in browser storage.

Mobile secure storage is isolated to `apps/mobile/src/storage/secure-storage.ts`, backed by `expo-secure-store`. It is for small sensitive session/auth-adjacent values only. General mobile preferences use `apps/mobile/src/storage/preferences-storage.ts`.

Local/test telemetry posts typed envelopes to `tools/telemetry-collector`, which stores sanitized trace data in SQLite under ignored `.local/` state. The web trace viewer reads those local APIs at `/app/telemetry`.

Telemetry redaction rules reject blocked attribute names case-insensitively:

- `authorization`
- `clerk`
- `cookie`
- `password`
- `secret`
- `set-cookie`
- `token`

Safe state snapshots are explicitly shaped. Project snapshots use IDs and lengths, such as `projectId`, `nameLength`, and optional `descriptionLength`; they must not include raw project names, descriptions, form payloads, auth tokens, cookies, or unrestricted application state.

Production telemetry remains adapter-based and vendor-neutral. Do not import vendor telemetry SDKs directly in app/backend code.
