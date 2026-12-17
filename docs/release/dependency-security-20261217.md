# Dependency security maintenance — 2026-12-17

The build/lint/test development graph resolves the following patched versions. Component source, public APIs and runtime dependency versions are unchanged.

| Dependency | Before | After | Upstream evidence |
| --- | --- | --- | --- |
| vite | 7.3.7 | 7.3.8 | [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) |
| semver | 6.3.1 | 6.3.2 | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) |
| semver | 7.8.5 | 7.8.6 | [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) |
| minimatch | 11.0.9 | 11.0.10 | [GHSA-3924-r96c-gp9w](https://github.com/advisories/GHSA-3924-r96c-gp9w) |

`vite` is the preview's development server/bundler and is also used by Vitest, `@vitejs/plugin-react` and `@tailwindcss/vite`; the preview's direct development range is raised to `^7.3.8`. `semver@6` is used by Babel through `@vitejs/plugin-react`; `semver@7` and `minimatch@11` are used by `@typescript-eslint/typescript-estree`. The semver and minimatch versions are enforced through range-scoped `pnpm.overrides`. The existing `minimatch@3.1.5` branch remains unchanged. None of the upgraded dependencies is in the production graph of the preview or either component package. The standalone consumer template (`web/fixtures/consumer`) now pins Vite 7.3.8 as well.

All four versions were published more than seven days before this change, so the workspace `minimumReleaseAge` policy applies without a new exception.

All four official npm tarballs were checked against their registry SHA-512 and the resolved lockfile integrity. Their original license bytes are identical to the replaced versions: MIT for vite, ISC for semver, BlueOak-1.0.0 for minimatch. Updated metadata, gitHead (where npm publishes one), license paths and hashes are in `third-party/inventory.json`; original source/font audit history is retained. All 433 locked versions remain covered. npm package inventories still contain only their respective runtime/peer graphs.

Validation uses the existing license check, lint, build, typecheck, unit/release tests and actual-tarball consumer/preview checks in the Verify workflow. Refer to the associated PR's checks for the result of the current commit. This record does not claim a complete security audit. GitHub's default-branch alerts may remain open until this change is merged and rescanned.

Changelog: N/A — development tooling and evidence maintenance only; no component, preview or runtime contract changes. npm publication remains with the publishing maintainer.
