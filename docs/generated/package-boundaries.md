# Package Boundaries

Generated: 2026-06-14
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

## Shared Packages

| Package                  | Boundary                                   |
| ------------------------ | ------------------------------------------ |
| `@starter/core`          | Pure TypeScript primitives only            |
| `@starter/domain`        | Product/domain schemas and logic           |
| `@starter/env`           | Raw env access and typed config validation |
| `@starter/tokens`        | Design tokens and themes                   |
| `@starter/ui-contracts`  | Shared UI prop and variant contracts       |
| `@starter/ui-web`        | Web implementation of shared UI controls   |
| `@starter/ui-mobile`     | React Native implementation of controls    |
| `@starter/telemetry`     | Typed telemetry contracts                  |
| `@starter/feature-flags` | Typed feature flags                        |
| `@starter/dev-only`      | Local/test-only helpers                    |
| `@starter/test`          | Test-only helpers                          |

## Tool Packages

| Package               | Boundary                            |
| --------------------- | ----------------------------------- |
| `tools/cli`           | Repository command control plane    |
| `@starter/local-auth` | Deterministic local/test JWT issuer |
