# Route Map

Generated: 2026-06-18
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

| Route                              | Surface | Screen key                  | Notes                               |
| ---------------------------------- | ------- | --------------------------- | ----------------------------------- |
| `/`                                | web     | `app.home`                  | Local-first shell entry             |
| `/docs`                            | web     | `public.docs`               | Public case-study surface           |
| `/sign-in`                         | web     | `auth.signIn`               | Clerk default sign-in or local auth |
| `/sign-in/$`                       | web     | `auth.signIn`               | Clerk sign-in callback paths        |
| `/sign-up`                         | web     | `auth.signUp`               | Clerk default sign-up or local note |
| `/sign-up/$`                       | web     | `auth.signUp`               | Clerk sign-up callback paths        |
| `/app`                             | web     | `app.home`                  | Protected app shell                 |
| `/app/shipments`                   | web     | `app.shipments.index`       | Customer shipment portal            |
| `/app/shipments/$shipmentId`       | web     | `app.shipments.detail`      | Customer-safe shipment detail       |
| `/app/admin/operations`            | web     | `app.admin.operations`      | Admin operations board              |
| `/app/admin/shipments/$shipmentId` | web     | `app.admin.shipmentConsole` | Admin shipment console              |
| `/app/profile`                     | web     | `app.profile`               | Safe profile and diagnostics route  |
| `/app/telemetry`                   | web     | local/test tooling          | Local trace viewer route            |
| `/app/dev/components`              | web     | local/test only             | Development component gallery       |
| `/`                                | mobile  | `app.home`                  | Redirects into protected app shell  |
| `/(auth)/sign-in`                  | mobile  | `auth.signIn`               | Local/test auth or Clerk boundary   |
| `/(auth)/sign-up`                  | mobile  | `auth.signUp`               | Clerk boundary outside local/test   |
| `/(app)/home`                      | mobile  | `app.home`                  | Protected mobile home screen        |
| `/(app)/driver`                    | mobile  | `app.driver.index`          | Driver assigned-shipment list       |
| `/(app)/driver/[shipmentId]`       | mobile  | `app.driver.shipmentDetail` | Driver shipment workflow            |
| `/(app)/profile`                   | mobile  | `app.profile`               | Safe profile and diagnostics screen |
| `/(app)/dev/components`            | mobile  | local/test only             | Development component gallery       |
