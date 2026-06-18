# Real Geocoded Shipments Design

Status: approved by delegation on 2026-06-18

## Goal

Shipment creation must use selected geocoded places and an actual route provider. The app must never invent coordinates, draw a fake route, or imply that a route exists when no route can be established.

## Provider Choice

Use an open data stack for the demo deployment:

- Photon/OpenStreetMap-compatible geocoding for address autocomplete.
- OSRM-compatible route geometry for driving routes.
- OpenFreeMap/MapLibre remains the basemap renderer.

The provider boundary must stay generic enough to replace Photon or OSRM with a managed provider later without rewriting shipment forms, Convex mutations, or map rendering.

## Product Behavior

The create shipment form replaces free-text origin and destination fields with address autocomplete controls. Users may type freely while searching, but the form cannot submit until both fields have selected provider-backed places with latitude and longitude.

After both places are selected, the web app requests a driving route. If the provider returns a route, the form shows a route preview, distance, duration, and two intermediate route checkpoints sampled from the returned geometry. Those intermediate checkpoints use real coordinates on the returned route. If provider labels are unavailable, the UI uses neutral labels such as `Route checkpoint 1` rather than fabricated place names.

If the route provider cannot establish a route, the shipment may still be created with a clear `route unavailable` state, selected origin and destination places, and no route line. The UI must show that routing failed and why. It must not fall back to a straight line between endpoints.

## Data Model

Shipments store:

- selected origin place
- selected destination place
- route status: `established` or `unavailable`
- route provider name
- route distance and duration when available
- route failure reason when unavailable

Established routes store route geometry separately from the shipment row so list queries do not move large geometry payloads. Shipment details can include stored geometry. Shipment summaries continue to include checkpoint previews.

Shipment checkpoints are created only from selected places and route geometry:

- established route: origin, two sampled route checkpoints, destination
- unavailable route: origin and destination only, with shipment-level route unavailable state

Legacy/demo seed rows can keep deterministic checkpoint data, but any renderer that lacks route geometry must fetch provider route geometry or show an unavailable state. It must not draw a synthetic route line.

## UI and Error Handling

Maps accept a route status in addition to checkpoints. When status is `unavailable`, maps render real markers/checkpoint lists plus a route unavailable notice. When status is `established` but route geometry is missing, maps try the configured route provider. If that request fails, maps show a route unavailable notice and no polyline.

Address autocomplete handles these states:

- not configured
- idle
- searching
- no matches
- provider error
- selected place

The form submit button stays disabled until origin and destination places are selected. If routing is unavailable, the submit action is still allowed but the route failure is visible before submission.

## Testing

Tests must cover:

- Photon result parsing and invalid result filtering.
- OSRM route parsing, route unavailable handling, and intermediate checkpoint sampling.
- Shipment map rendering no route line when route geometry is absent or unavailable.
- Shipment form requires selected places, not just typed text.
- Convex create mutation persists selected places, route status, route geometry, and checkpoints.
- Seed/list/detail adapters continue to render existing seeded shipments without invented geometry.

## Deployment

Add `PUBLIC_GEOCODING_URL` / `VITE_PUBLIC_GEOCODING_URL` as an optional public web/Vercel env. Staging and production should set it to the Photon-compatible endpoint. Existing OSRM route envs remain the route provider for now.
