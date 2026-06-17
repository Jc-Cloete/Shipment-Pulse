# Schema Summary

Generated: 2026-06-12
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

## Tables

### users

| Field                  | Validator                                        |
| ---------------------- | ------------------------------------------------ |
| `externalAuthProvider` | `v.union(v.literal("clerk"), v.literal("test"))` |
| `externalAuthId`       | `v.string()`                                     |
| `email`                | `v.optional(v.string())`                         |
| `displayName`          | `v.optional(v.string())`                         |
| `imageUrl`             | `v.optional(v.string())`                         |
| `lastSeenAt`           | `v.optional(v.number())`                         |
| `createdAt`            | `v.number()`                                     |
| `updatedAt`            | `v.number()`                                     |

Indexes:

- `by_external_auth`: externalAuthProvider, externalAuthId

### projects

| Field         | Validator                                             |
| ------------- | ----------------------------------------------------- |
| `ownerUserId` | `v.id("users")`                                       |
| `name`        | `v.string()`                                          |
| `description` | `v.optional(v.string())`                              |
| `status`      | `v.union(v.literal("active"), v.literal("archived"))` |
| `createdAt`   | `v.number()`                                          |
| `updatedAt`   | `v.number()`                                          |

Indexes:

- `by_owner_status_updatedAt`: ownerUserId, status, updatedAt
- `by_owner_createdAt`: ownerUserId, createdAt

## Auth Model

- Clerk and deterministic local/test JWT identities map into the internal `users` table.
- Domain rows reference internal Convex user IDs, not provider IDs.
- Local/test auth is contained to `APP_ENV=local` and `APP_ENV=test`.

## Internal Functions

- `internal/seed:seedLocalData`: idempotent local/test seed for deterministic users and projects.
