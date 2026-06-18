# Security

Status: Shipment Pulse Clerk auth and authorization boundary
Last reviewed: 2026-06-18

Security controls include secret scanning, typed env validation, supply-chain checks, auth boundary tests, and telemetry redaction.

## Lightweight Threat Model

- Assets: source code, secrets, auth identities, user data, deployment config, telemetry.
- Trust boundaries: local machine, CI, provider secret stores, Convex, Clerk, Vercel, EAS.
- Controls: no real env files in git, pinned dependencies, gitleaks, strict config validation, dev-only boundary checks.

## Local Hooks And Secret Scanning

`lefthook` is the local hook orchestrator:

- pre-commit runs `gitleaks protect --staged --redact`, `pnpm lint:staged`, and `verify --fast`
- pre-push runs `verify --changed`
- CI and public-release verification remain authoritative

`gitleaks` is required local tooling. Install it with `brew install gitleaks` on macOS. The baseline allowlist is limited to sanitized planning docs; never allowlist real secrets.

## Auth Trust Boundary

Real environments trust Clerk JWTs through Convex auth configuration. Convex auth config requires:

- `CLERK_JWT_ISSUER_DOMAIN`
- `CLERK_JWT_APPLICATION_ID`

Application code must not treat provider IDs as domain ownership IDs. Clerk and local/test subjects map into internal `users` rows, and domain rows reference those internal IDs.

Shipment Pulse role authorization is enforced through Convex memberships and model helpers. Customer access resolves a `customer` membership before reading organization-owned shipments, admin actions require an `admin` membership, and driver actions require the shipment assignment to match the internal driver user ID. UI role labels and route visibility are not authorization controls.

The web and mobile access-denied route fallbacks are usability boundaries only. They catch known auth and membership errors after Convex rejects a protected route query, then offer recovery actions such as `Go back`, `/app/shipments`, or `Open driver work`; they must never replace backend membership checks.

The web demo onboarding gate is also a usability boundary. In demo mode, it may grant the signed-in
Clerk account ordinary demo memberships before rendering protected route content, but Convex
membership checks remain authoritative for every shipment query and mutation.

## Customer Shipment View Boundary

The customer web routes are safe-view routes, not internal operations consoles.

- `/app/shipments` uses `webApi.shipments.customerList` and renders only customer-owned shipment summary fields.
- `/app/shipments/$shipmentId` uses `webApi.shipments.customerGet` and maps events through `customerVisibleMessage`; route code intentionally ignores `internalMessage`.
- Customer detail suppresses internal timeline sections, driver-only operational notes, raw telemetry payloads, and admin assignment/resolution controls.
- Archive/cancel actions are visible only for `draft` and `booked` customer shipments. Convex authorization remains the enforcement layer for the mutation.
- Customer telemetry records safe identifiers, status, risk, counts, and field lengths only. It must not send raw origin, destination, contact reference, internal notes, proof media, or driver-only details.

## Admin Operations Boundary

The admin web routes are internal operations surfaces.

- `/app/admin/operations` and `/app/admin/shipments/$shipmentId` call admin-only Convex APIs; Convex membership checks remain the enforcement boundary.
- Component-level forbidden states exist for local/test coverage, but UI state is not authorization.
- Admin console routes may display internal event messages and exception descriptions because they are dispatcher-only surfaces.
- Internal notes and resolution notes are sent only to Convex mutations that require admin access. Telemetry records note lengths, identifiers, status, risk, and counts, not note bodies.
- Customer-visible updates are explicit admin actions and must be separated from internal notes in UI and route mapping.

## Local/Test Auth

The deterministic local auth issuer is intentionally not a production security primitive.

- It listens on `127.0.0.1:4522`.
- Its key material is committed so local/test tokens are reproducible.
- It is trusted only when `APP_ENV=local` or `APP_ENV=test`.
- It issues deterministic customer, admin/dispatcher, and driver users from `@starter/test`.
- Its browser CORS allowlist is limited to the local web and preview origins.

Do not allow deterministic local auth in staging or production. If a future change broadens local auth trust, add failing tests before changing runtime behavior.

Implementation rule: `useLocalAuth` is a local/test hook, not a generic account hook. It may appear
only inside the local auth boundary itself or explicitly `Local*` components/functions that are
rendered behind a local/test environment gate. Staging and production account/profile UI must use
Clerk hooks for provider identity and Convex `users`/membership APIs for domain identity.

The local/test role fixtures are only identity fixtures. Clerk remains the real auth boundary for non-local environments, and Shipment Pulse authorization must still be enforced by Convex membership/model helpers rather than by trusting UI-selected role labels.

## Source Boundary Enforcement

`./scripts/verify` enforces:

- no raw env reads outside approved env boundary modules
- no direct `localStorage` or `sessionStorage` access outside the web storage wrapper
- no `useLocalAuth` calls outside the local auth boundary or explicitly `Local*` local/test components
- no direct telemetry vendor SDK imports in app/backend source
- no positional arbitrary telemetry calls
- no `console.log` in app/backend source
- no JavaScript/JSX source files outside approved generated Convex output
- generated schema docs stay aligned with `convex/schema.ts`
- dependency inventory stays current
- dependency licenses satisfy `docs/DEPENDENCIES.md`
- forbidden direct dependencies stay out of package manifests
- public-release scans catch local state, provider IDs, local paths, private URLs, reachable Git history, and broken README/AGENTS links

Generated Convex JavaScript under `convex/_generated/` is allowed because it is produced by Convex and paired with checked TypeScript source.

## Provisioning And Secrets

`./scripts/provision` is the only baseline path for cloud provider setup. It must not assume a Clerk CLI. Clerk setup uses explicit guided dashboard steps and verifies required values by presence only.

Provider IDs, `.vercel/`, real env files, deploy tokens, Clerk keys, Convex deploy keys, Vercel tokens, and EAS credentials must not be committed. Real values belong in provider secret stores or ignored local env/state files. `.local/generated/provisioning-state.json` may record provider, target, resource labels, manual-step status, and env variable presence, but never raw secret values.

## Web Auth And Storage

Real web auth uses Clerk default components. Local/test web auth uses deterministic local tokens from the local auth issuer and a visible local user switcher. The local user switcher must remain local/test only.

Do not store auth tokens, profile caches, domain records, or telemetry payloads in browser storage. The approved web storage wrapper is for non-sensitive UI preferences only.

## Mobile Auth And Storage

Real mobile auth uses Clerk Expo `ClerkProvider` and native `AuthView`. Local/test mobile auth uses deterministic local tokens from the same local auth issuer and a visible local user switcher.

Mobile protected routes run under `ProtectedShell`, which wraps authenticated route children with `MobileProtectedRouteBoundary`. The boundary renders native access-denied recovery for known Convex auth and membership errors; Convex membership checks remain the only enforcement layer.

Mobile code must access secure token storage only through `apps/mobile/src/storage/secure-storage.ts`. The current baseline isolates direct `expo-secure-store` imports to that wrapper and uses preference storage only for non-sensitive UI choices.

## Telemetry Safety

Telemetry is typed operational data. App/backend code must use `@starter/telemetry` adapters and event shapes, not direct vendor SDKs or ad hoc logs.

The local collector is development/test tooling. It stores sanitized SQLite data under ignored `.local/telemetry/` and may be exposed to a trusted LAN only through explicit `./scripts/start --lan`.
