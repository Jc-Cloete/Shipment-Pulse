# Platform Decisions

Status: Phase 7 reviewed baseline
Last reviewed: 2026-06-15

- Web and mobile are first-class.
- Desktop is out of scope for v0.
- macOS is the first bootstrap target.
- Linux support remains a design constraint.
- The current implementation has web and mobile vertical slices, local telemetry collector/viewer tooling, hardened verification, split CI, and Vercel repository config. Mobile uses Expo development builds, not Expo Go.
