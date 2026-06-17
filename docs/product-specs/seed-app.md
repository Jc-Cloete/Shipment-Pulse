# Seed App

Status: Phase 7 web, mobile, and telemetry seed slice complete
Last reviewed: 2026-06-15

The seed app demonstrates a lean `projects` vertical slice with ownership, validation, live Convex updates, shared UI practices, and tests.

Current web and mobile behavior:

- signed-in users can list active projects
- signed-in users can create projects
- signed-in users can edit a project detail route
- signed-in users can archive projects
- archived projects are removed from the active list
- profile diagnostics show safe account, internal user, environment, and build metadata
- web and mobile emit typed operational telemetry for the project journey
- the local trace viewer shows the collected journey at `/app/telemetry`

Web and mobile share the same domain schema, test IDs, form validation, Convex APIs, and loading/empty/error state expectations. Platform UI remains implemented separately through `@starter/ui-web` and `@starter/ui-mobile`.
