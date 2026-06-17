# AGENTS.md

This repository is an agent-first starter template. Read this file first, then open the linked docs needed for the active task.

## Operating Rules

- Keep `README.md` short and human-facing.
- Treat `docs/` as the source of truth.
- Do not add app code before the guardrails for the relevant layer exist.
- Use strict TypeScript and named exports.
- Do not introduce JavaScript or JSX source files.
- Do not access raw env values outside env boundary modules.
- Do not commit real env files, local generated state, traces, logs, screenshots, or machine-specific provisioning data.

## Commands

```bash
./scripts/doctor
./scripts/status
./scripts/verify
./scripts/start
./scripts/customize
./scripts/provision
./scripts/seed
./scripts/reset-local
./scripts/stop
```

## Where To Look

- Architecture: `ARCHITECTURE.md`
- Configuration: `docs/CONFIGURATION.md`
- Testing: `docs/TESTING.md`
- Backend: `docs/BACKEND.md`
- Frontend: `docs/FRONTEND.md`
- Mobile: `docs/MOBILE.md`
- Security: `docs/SECURITY.md`
- Privacy: `docs/PRIVACY.md`
- Dependencies: `docs/DEPENDENCIES.md`
- Active plans: `docs/exec-plans/active/`

## Completion Checklist

- Run `./scripts/verify`.
- Update docs when behavior or boundaries change.
- Keep generated docs template-safe.
- Commit focused changes.
