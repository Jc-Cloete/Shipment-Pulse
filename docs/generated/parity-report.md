# Web/Mobile Parity Report

Generated: 2026-06-15
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

## Web Baseline

| Area             | Status | Notes                                                  |
| ---------------- | ------ | ------------------------------------------------------ |
| Routes           | pass   | Web and mobile expose the seed route/screen manifests  |
| Shared controls  | pass   | Web and mobile use platform UI wrapper packages        |
| Tokens/contracts | pass   | UI packages consume shared tokens/contracts            |
| Projects slice   | pass   | Web and mobile create/edit/archive through Convex APIs |
| Telemetry        | pass   | Web and mobile emit typed operational telemetry        |
| Trace viewer     | pass   | Local viewer route is served from the web app          |
| Shell controls   | pass   | Environment badge and theme controls exist on both     |
| Test IDs         | pass   | Project/profile surfaces use shared test IDs           |
| Web smokes       | pass   | Desktop/mobile Chromium, axe, and Lighthouse run       |
| Mobile smokes    | wired  | Maestro iOS/Android flows are present for local runs   |
