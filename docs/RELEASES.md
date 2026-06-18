# Releases

Status: Phase 7 public-release baseline
Last reviewed: 2026-06-15

Release flow is feature branch to `main`, then validated `main` to `prod`.

Branch/environment policy:

- feature branch -> PR -> `main`
- `main` -> staging/preview
- validated `main` -> PR -> `prod`
- `prod` -> production/public-release checks

Run `./scripts/verify` before committing routine changes. Run `./scripts/verify --full` before merging browser/mobile-sensitive work to `main`. Run `./scripts/verify --public-release` before promoting to `prod`. Mobile release steps may remain manually approved while simulator/emulator CI hardening evolves.

Do not add public contribution workflow files, issue templates, PR templates, contribution guides, code of conduct, or package publishing/versioning files to the baseline unless the project explicitly chooses to become community-maintained.
