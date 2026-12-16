# npm development dependency alerts (2026-12-16)

Read-only triage on Lighthouse Control Center main `8377955fc544129d1f816fa84b3d70ed80c75682` found four open Dependabot alerts. Each package match was present in `package-lock.json`; the separate root `markdownlint-cli2@0.24.0` copy already resolved patched versions, but that did not remove the vulnerable nested copy.

The affected development-only chain was:

```text
@juangcarmona/lighthouse@0.16.0
└─ markdownlint-cli2@0.23.3
   ├─ markdown-it@15.0.1
   └─ smol-toml@1.8.0
```

| Alert | Advisory | Nested version and affected range | First patched version |
| --- | --- | --- | --- |
| #26, high | [GHSA-gfr2-rv44-r23c](https://github.com/markdown-it/markdown-it/security/advisories/GHSA-gfr2-rv44-r23c) / CVE-2026-111758 | `markdown-it@15.0.1`, `>=15.0.0 <15.0.3` | `15.0.3` |
| #25, low | [GHSA-vfgh-jcmw-g37q](https://github.com/markdown-it/markdown-it/security/advisories/GHSA-vfgh-jcmw-g37q) / CVE-2026-111766 | `markdown-it@15.0.1`, `>=15.0.0 <15.0.3` | `15.0.3` |
| #24, high | [GHSA-r7fv-28h4-cvq7](https://github.com/markdown-it/markdown-it/security/advisories/GHSA-r7fv-28h4-cvq7) / CVE-2026-111759 | `markdown-it@15.0.1`, `>=15.0.0 <15.0.2` | `15.0.2` |
| #23, moderate | [GHSA-r4xh-jqrq-34v2](https://github.com/squirrelchat/smol-toml/security/advisories/GHSA-r4xh-jqrq-34v2) | `smol-toml@1.8.0`, `<=1.8.0` | `1.9.0` |

The alerts describe dependency versions, not a demonstrated application exploit. All four dependencies are development-only. The nested markdownlint CLI's factory can configure MarkdownIt with `html: true` when that CLI invokes the factory; the checked-in configuration does not establish that this MarkdownIt factory path is invoked. The smartquotes advisory requires `typographer: true`; the checked-in markdownlint configuration does not enable it. The TOML parser is used for TOML configuration files; this repository's markdownlint configuration is JSONC, and its normal markdownlint script resolves the patched root CLI. No exploit reproduction was performed, and application exploitability is not established.

The lockfile override is scoped to the exact parent and nested CLI versions, setting only `markdown-it@15.0.3` and `smol-toml@1.9.1`. It leaves direct package pins, workflows, grants and source behavior unchanged. Remove the override when a later `@juangcarmona/lighthouse` release resolves this nested chain to at least those versions; regenerate the lockfile and confirm the alert graph before removal.

After regeneration, `npm ls markdown-it smol-toml --all` exited 0 and showed the nested `markdownlint-cli2@0.23.3` resolving both patched versions. Its own benign markdownlint CLI run also exited 0. The first `npm audit --json` exited 1 for a moderate `semver` advisory ([GHSA-rfgr-cjwv-66j6](https://github.com/npm/node-semver/security/advisories/GHSA-rfgr-cjwv-66j6)), with installed `semver@7.8.5` in the range `>=7.0.0 <7.8.6`. The chain was `@commitlint/cli@21.2.4` → `@commitlint/lint@21.2.4` → `@commitlint/is-ignored@21.2.3` → `semver@7.8.5`; the installed `@commitlint/is-ignored` uses `semver.valid()` to recognize release versions, and no affected range-parsing path was demonstrated. npm's lock-only update moved that single resolved package to patched `7.8.6` without adding an override or changing direct package pins. On the final lock, `npm ci` and `npm ls markdown-it smol-toml semver --all` exited 0, `npm audit --json` exited 0 with zero reported vulnerabilities, the nested CLI smoke and docs lint exited 0, and branch-name and commitlint checks exited 0. Full `npm run verify` exited 0 on the immediately preceding lock version before only the semver lock entry was updated; final-head CI remains the full-suite verification for that small lock-only change. GitHub's Dependabot alert graph has not yet been rescanned, so this evidence does not claim that the four original GitHub alerts have closed.
