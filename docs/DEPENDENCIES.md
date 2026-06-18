# Dependencies

Status: Phase 8 supply-chain baseline
Last reviewed: 2026-06-15

Runtime dependencies require written justification. Dependency versions are pinned and updated through reviewed changes.

## Package Manager Policy

- `pnpm` is pinned through `packageManager` and `.mise.toml`.
- `.npmrc` records npm-compatible defaults for peer auto-installing, strict peers, and dependency verification.
- `pnpm-workspace.yaml` is the effective pnpm policy surface for this repo. It enforces strict peer settings, disables `verifyDepsBeforeRun`, and records reviewed peer exceptions.
- Scripts must not implicitly mutate `node_modules` before every run. Setup and verification perform explicit installs instead.
- `./scripts/verify` runs `pnpm install --frozen-lockfile` once before quality gates so a fresh clone has a deterministic verification path.
- Security overrides live in `pnpm-workspace.yaml`, not `package.json`, because pnpm 11 reads workspace settings from the workspace file.
- Peer exceptions are limited to known optional/transitive stacks or deliberate tool-version gaps: Solana wallet peers from Clerk transitives, isolated-peer reports for already declared Expo/test peers, Expo SDK-aligned React Native test tooling, TypeScript 6 with `tsconfck`, and Expo/Reanimated-aligned `react-native-worklets`.

## Runtime Dependency Rationale

- `convex`: canonical backend, database, generated API surface, and live query runtime.
- `@clerk/clerk-react`: real web auth provider using Clerk default components.
- `jose`: deterministic local/test JWT issuer for Convex-compatible auth.
- `zod`: shared domain validation and form schemas.
- `react` and `react-dom`: web runtime.
- `react-native`, `expo`, `expo-router`, `expo-dev-client`, `expo-linking`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`, `react-native-safe-area-context`, and `react-native-screens`: mobile runtime, routing, and Expo development-build loop.
- `@clerk/expo`: real mobile auth provider using Clerk Expo `ClerkProvider`, SecureStore-backed token cache, and native `AuthView` for staging/production sign-in and sign-up.
- `expo-auth-session` and `expo-web-browser`: Clerk Expo auth session/browser support.
- `expo-secure-store`: mobile secure storage implementation behind the local wrapper only.
- `@tanstack/react-router`: typed web routing without adding TanStack Start.
- `react-hook-form` and `@hookform/resolvers`: typed web form state and Zod integration.
- `lucide-react`: web icon source, wrapped by `@starter/ui-web`.
- `maplibre-gl`: optional web map renderer for real basemap tiles behind the shipment map boundary.
  It is only activated when a public map style URL is configured; deterministic SVG maps remain the
  default local/test fallback. Theme-specific style URLs keep dark mode on a dark basemap.
- `recharts`: web dashboard charting behind the `@starter/ui-web/charts` subpath for responsive
  doughnut, stacked bar, and sparkline wrappers without hand-rolling chart mechanics.
- `lucide-react-native` and `react-native-svg`: mobile icon source, wrapped by `@starter/ui-mobile`.

## Local Tooling Runtime Rationale

- `hono`: local telemetry collector HTTP service with a small, explicit API surface.
- `@hono/node-server`: Node runtime adapter for the local collector.
- `better-sqlite3`: local SQLite storage for trace/session querying under ignored `.local/` state.
- `drizzle-orm`: typed SQL/schema helpers for collector storage.

The telemetry collector and trace viewer are local/dev/test tooling. They are not production observability infrastructure, and production telemetry remains adapter-based and vendor-neutral.

## Test And Tooling Rationale

- `convex-test` and `@edge-runtime/vm`: Convex unit/integration testing.
- `vitest`, `jsdom`, Testing Library, and `@testing-library/jest-dom`: shared package and web component tests.
- `@playwright/test`, `playwright`, and `@axe-core/playwright`: web smoke and accessibility checks.
- `@lhci/cli`: deterministic local Lighthouse assertions.
- `jest`, `jest-expo`, `@react-native/jest-preset`, `@types/jest`, `test-renderer`, and `@testing-library/react-native`: mobile component tests. Jest is pinned to `29.7.0` because `jest-expo@56.0.5` is not compatible with Jest 30 in this repo.
- `dependency-cruiser`, ESLint, Prettier, TypeScript, Turborepo, and tsx: boundary, quality, and task orchestration tooling.
- `lefthook`, `lint-staged`, and `gitleaks`: local hook orchestration, staged formatting/linting, and secret scanning.
- `yaml`: deterministic `pnpm-lock.yaml` parsing for the bounded npm advisory audit check.

## Advisory Audit Policy

`verify --ci` and `verify --public-release` run a bounded high/critical advisory audit by reading `pnpm-lock.yaml`, sending package/version sets to the npm bulk advisory API, and failing on high or critical advisories. This replaces direct `pnpm audit` subprocess usage because the pinned Node 24 + pnpm 11 audit path can hang without actionable output.

## License Policy

Allowed by default: `MIT`, `Apache-2.0`, `BSD`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `0BSD`, and `MIT-0`. License expressions are allowed when every required license is allowed, or when an `OR` expression includes an allowed alternative.

Review-required licenses fail verification until this document records package, version, license, reason, and review date.

| Package                             | Version            | License                            | Reason                                                                                           | Reviewed   |
| ----------------------------------- | ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------ | ---------- |
| `@segment/loosely-validate-event`   | `2.0.0`            | `Unknown`                          | Transitive dependency of Clerk/Solana auth tooling paths; reviewed as provider tooling only.     | 2026-06-15 |
| `@bytecodealliance/preview2-shim`   | `0.17.6`           | `(Apache-2.0 WITH LLVM-exception)` | Transitive dependency of pinned Vercel tooling; used only for provisioning/dev tooling.          | 2026-06-15 |
| `@edge-runtime/format`              | `2.2.1`            | `MPL-2.0`                          | Transitive dependency of Vercel tooling; MPL applies at package boundary.                        | 2026-06-15 |
| `@edge-runtime/node-utils`          | `2.3.0`            | `MPL-2.0`                          | Transitive dependency of Vercel tooling; MPL applies at package boundary.                        | 2026-06-15 |
| `@edge-runtime/ponyfill`            | `2.4.2`            | `MPL-2.0`                          | Transitive dependency of Vercel tooling; MPL applies at package boundary.                        | 2026-06-15 |
| `@edge-runtime/primitives`          | `4.1.0`            | `MPL-2.0`                          | Transitive dependency of Vercel tooling; MPL applies at package boundary.                        | 2026-06-15 |
| `@expo/logger`                      | `20.0.0`           | `BUSL-1.1`                         | Transitive dependency of pinned EAS CLI; used only for provisioning/dev tooling.                 | 2026-06-15 |
| `@expo/steps`                       | `20.1.0`           | `BUSL-1.1`                         | Transitive dependency of pinned EAS CLI; used only for provisioning/dev tooling.                 | 2026-06-15 |
| `@expo/turtle-spawn`                | `20.0.0`           | `BUSL-1.1`                         | Transitive dependency of pinned EAS CLI; used only for provisioning/dev tooling.                 | 2026-06-15 |
| `@mapbox/jsonlint-lines-primitives` | `2.0.2`            | `Unknown`                          | Transitive dependency of MapLibre style parsing; reviewed as client-side map rendering metadata. | 2026-06-18 |
| `@vercel/cli-auth`                  | `0.3.0`            | `Unknown`                          | Transitive dependency of pinned Vercel CLI; reviewed as provider tooling only.                   | 2026-06-15 |
| `@axe-core/playwright`              | `4.11.3`           | `MPL-2.0`                          | Dev-only accessibility testing wrapper.                                                          | 2026-06-15 |
| `argparse`                          | `2.0.1`            | `Python-2.0`                       | Transitive CLI parser in tooling-only dependency paths.                                          | 2026-06-15 |
| `axe-core`                          | `4.11.4`, `4.12.1` | `MPL-2.0`                          | Dev-only accessibility engine used by axe checks.                                                | 2026-06-15 |
| `big-integer`                       | `1.6.52`           | `Unlicense`                        | Transitive dependency in auth/tooling paths; permissive public-domain style license.             | 2026-06-15 |
| `caniuse-lite`                      | `1.0.30001799`     | `CC-BY-4.0`                        | Browser compatibility metadata used by build/test tooling.                                       | 2026-06-15 |
| `chownr`                            | `3.0.0`            | `BlueOak-1.0.0`                    | Transitive dependency of pinned Vercel/EAS tooling.                                              | 2026-06-15 |
| `edge-runtime`                      | `2.5.9`            | `MPL-2.0`                          | Transitive dependency of Vercel tooling; MPL applies at package boundary.                        | 2026-06-15 |
| `golden-fleece`                     | `1.0.9`            | `Unknown`                          | Transitive dependency of pinned EAS CLI; reviewed as provider tooling only.                      | 2026-06-15 |
| `glob`                              | `13.0.6`           | `BlueOak-1.0.0`                    | Tooling transitive used for file discovery.                                                      | 2026-06-15 |
| `isbot`                             | `5.1.42`           | `Unlicense`                        | Transitive runtime helper from routing/rendering stack; permissive public-domain style license.  | 2026-06-15 |
| `jackspeak`                         | `3.4.3`            | `BlueOak-1.0.0`                    | Transitive dependency of pinned provider CLIs.                                                   | 2026-06-15 |
| `lightningcss`                      | `1.32.0`           | `MPL-2.0`                          | Build-tool CSS transformer; MPL applies at package boundary.                                     | 2026-06-15 |
| `lightningcss-darwin-arm64`         | `1.32.0`           | `MPL-2.0`                          | Platform binary for build-tool CSS transformer.                                                  | 2026-06-15 |
| `lru-cache`                         | `11.5.1`           | `BlueOak-1.0.0`                    | Tooling transitive cache implementation.                                                         | 2026-06-15 |
| `mdn-data`                          | `2.0.14`, `2.27.1` | `CC0-1.0`                          | Browser/CSS metadata used by build/test tooling.                                                 | 2026-06-15 |
| `minimatch`                         | `10.2.5`           | `BlueOak-1.0.0`                    | Tooling transitive glob matcher.                                                                 | 2026-06-15 |
| `minipass`                          | `7.1.3`            | `BlueOak-1.0.0`                    | Tooling transitive stream helper.                                                                | 2026-06-15 |
| `package-json-from-dist`            | `1.0.1`            | `BlueOak-1.0.0`                    | Transitive dependency of pinned provider CLIs.                                                   | 2026-06-15 |
| `path-scurry`                       | `2.0.2`            | `BlueOak-1.0.0`                    | Tooling transitive path walker.                                                                  | 2026-06-15 |
| `qrcode-terminal`                   | `0.12.0`           | `Apache 2.0`                       | Transitive dependency of pinned provider CLIs; equivalent permissive Apache notice.              | 2026-06-15 |
| `sax`                               | `1.6.0`            | `BlueOak-1.0.0`                    | Transitive parser in tooling paths.                                                              | 2026-06-15 |
| `stream-buffers`                    | `2.2.0`            | `Unlicense`                        | Transitive test/tooling helper; permissive public-domain style license.                          | 2026-06-15 |
| `tar`                               | `7.5.7`, `7.5.16`  | `BlueOak-1.0.0`                    | Transitive dependency of pinned provider CLIs.                                                   | 2026-06-15 |
| `yallist`                           | `5.0.0`            | `BlueOak-1.0.0`                    | Transitive dependency of pinned provider CLIs.                                                   | 2026-06-15 |

Blocked by default for runtime additions: `GPL*`, `AGPL*`, unknown, unlicensed, or custom restrictive licenses. `MPL*`, `LGPL*`, `EPL*`, and `CC*` require explicit review unless an allowed `OR` alternative applies.

## Approved Dependency Build Scripts

- `esbuild`: required by TypeScript tooling such as `tsx` and Vitest.
- `unrs-resolver`: required by resolver tooling used by the lint/import stack.
- `@clerk/shared`: required Clerk install hook.
- `better-sqlite3`: required native SQLite binding for the local telemetry collector.
- `lefthook`: required to install local hook binaries.

Denied optional build scripts:

- `browser-tabs-lock`: Clerk transitive thank-you postinstall; not required for baseline behavior.
- `core-js`: Clerk transitive banner/funding postinstall; not required for baseline behavior.
- `dtrace-provider`: optional tracing native binding from provider CLI transitives; not required for baseline behavior.
- `bufferutil` and `utf-8-validate`: optional websocket native accelerators; not required for baseline behavior.

## Security Overrides

- `@xmldom/xmldom@0.8.13`: overrides vulnerable transitive ranges from mobile/EAS tooling while preserving Expo plist parser compatibility.
- `esbuild@0.28.1`: overrides vulnerable transitive ranges from Convex/build tooling until upstream ranges catch up.
- `form-data@4.0.6`: overrides vulnerable transitive ranges from provider/mobile tooling.
- `minimatch@10.2.5`: overrides vulnerable transitive ranges from provider/mobile tooling.
- `node-forge@1.4.0`: overrides vulnerable transitive ranges from provider/mobile tooling.
- `path-to-regexp@6.3.0` / `path-to-regexp@8.4.2`: override vulnerable transitive route-pattern ranges without crossing major versions unnecessarily.
- `tar@7.5.16`: overrides vulnerable transitive ranges from provider/mobile tooling.
- `tmp@0.2.7`: overrides vulnerable transitive ranges from Lighthouse tooling until upstream ranges catch up.
- `undici@6.26.0` / `undici@7.28.0`: override vulnerable Vercel, jsdom, and sandbox
  tooling HTTP client ranges to patched releases without crossing major versions unnecessarily.
- `ws@8.21.0`: overrides vulnerable transitive websocket ranges without crossing major versions unnecessarily.
