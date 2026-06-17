# Web/Mobile Parity Report

Generated: 2026-06-17
Source command: `./scripts/verify`
Edit policy: Do not edit manually after generators are implemented.

## Shipment Pulse Baseline

| Area             | Status       | Notes                                                                  |
| ---------------- | ------------ | ---------------------------------------------------------------------- |
| Routes           | pass         | Web exposes shipment/admin placeholders; mobile exposes driver routes  |
| Shared controls  | pass         | Web and mobile use platform UI wrapper packages                        |
| Tokens/contracts | pass         | UI packages consume shared tokens/contracts                            |
| Shipments API    | pass         | Web and mobile wrappers expose typed Shipment Pulse Convex APIs        |
| Driver slice     | placeholder  | Mobile driver list/detail placeholders own required workflow test IDs  |
| Telemetry        | pass         | Shipment event builders and `shipment.state` snapshots are typed       |
| Trace viewer     | pass         | Local collector stores project and shipment state timeline snapshots   |
| Shell controls   | pass         | Environment badge and theme controls exist on both surfaces            |
| Test IDs         | pass         | Shipment, admin operations, and driver surfaces use shared test IDs    |
| Web smokes       | transitional | Existing project smokes remain until customer/admin flows replace them |
| Mobile smokes    | wired        | Maestro iOS/Android driver smoke files are present for local runs      |
