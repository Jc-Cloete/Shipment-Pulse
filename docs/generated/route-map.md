# Route Map

Generated: 2026-06-15
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

| Route                      | Surface | Screen key            | Notes                                    |
| -------------------------- | ------- | --------------------- | ---------------------------------------- |
| `/`                        | web     | `app.home`            | Local-first shell entry                  |
| `/sign-in`                 | web     | `auth.signIn`         | Clerk default sign-in or local/test auth |
| `/sign-up`                 | web     | `auth.signUp`         | Clerk default sign-up or local/test note |
| `/app`                     | web     | `app.home`            | Protected app shell                      |
| `/app/projects`            | web     | `app.projects.index`  | Seed projects list route                 |
| `/app/projects/$projectId` | web     | `app.projects.detail` | Seed project detail/edit route           |
| `/app/profile`             | web     | `app.profile`         | Safe profile and diagnostics route       |
| `/app/telemetry`           | web     | local/test tooling    | Local trace viewer route                 |
| `/app/dev/components`      | web     | local/test only       | Development component gallery            |
| `/`                        | mobile  | `app.home`            | Redirects into protected app shell       |
| `/(auth)/sign-in`          | mobile  | `auth.signIn`         | Local/test auth or Clerk boundary        |
| `/(auth)/sign-up`          | mobile  | `auth.signUp`         | Clerk boundary outside local/test        |
| `/(app)/home`              | mobile  | `app.home`            | Protected mobile home screen             |
| `/(app)/projects`          | mobile  | `app.projects.index`  | Seed projects list screen                |
| `/(app)/projects/[id]`     | mobile  | `app.projects.detail` | Seed project detail/edit screen          |
| `/(app)/profile`           | mobile  | `app.profile`         | Safe profile and diagnostics screen      |
| `/(app)/dev/components`    | mobile  | local/test only       | Development component gallery            |
