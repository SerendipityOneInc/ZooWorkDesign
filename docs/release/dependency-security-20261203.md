# Dependency security maintenance — 2026-12-03

The lint/test development graph resolves the following patched versions. Component source, public APIs and runtime dependency versions are unchanged.

| Dependency | Before | After | Upstream evidence |
| --- | --- | --- | --- |
| cross-spawn | 7.0.6 | 7.1.2 | [GHSA-ghv9-86vm-4v8m](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m), [Windows follow-up fixes](https://github.com/moxystudio/node-cross-spawn/blob/v7.1.2/CHANGELOG.md) |
| minimatch | 11.0.1 | 11.0.9 | [Compile time](https://github.com/isaacs/minimatch/security/advisories/GHSA-cf2h-pxjq-68xw), [literal escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4), [cache retention](https://github.com/advisories/GHSA-hqmv-qgp3-jx75) |
| ws | 8.22.0 | 8.23.0 | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) |

`cross-spawn` is used by ESLint; `minimatch@11` is used by `@typescript-eslint/typescript-estree`; `ws` is used by jsdom. The existing `minimatch@3.1.5` branch remains unchanged. None of the upgraded dependencies is in the production graph of the preview or either component package. npm audit found the additional minimatch/ws advisories while checking the two original Dependabot alerts, so the final patch addresses those too.

The workspace retains its seven-day `minimumReleaseAge` policy. There is one exact-version exception for `cross-spawn@7.1.2`, published 2026-11-29 03:57 UTC, to install the security patch and its Windows follow-up fixes. Remove that exception after **2026-12-06 03:57 UTC (11:57 Asia/Shanghai)**. It does not exempt future versions or other packages. The override stays pinned to the reviewed version.

All three official npm tarballs were checked against their registry SHA-512 and the resolved lockfile integrity. Their original license bytes are unchanged: MIT for cross-spawn/ws, BlueOak-1.0.0 for minimatch. Updated metadata, gitHead, license paths and hashes are in `third-party/inventory.json`; original source/font audit history is retained. All 433 locked versions remain covered. npm package inventories still contain only their respective runtime/peer graphs.

Validation uses the existing license check, lint, build, typecheck, unit/release tests and actual-tarball consumer/preview checks in the Verify workflow. Refer to the associated PR's checks for the result of the current commit. This record does not claim Windows-specific behavioral testing or a complete security audit. GitHub's default-branch alerts may remain open until this change is merged and rescanned.

Changelog: N/A — development tooling and evidence maintenance only; no component, preview or runtime contract changes. npm publication remains with the publishing maintainer.
