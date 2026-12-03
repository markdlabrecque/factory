# Cloudflare Oxlint foundation

**Status: foundation only, not full-preset adoption.** The unchanged official
Cloudflare preset currently fails on maintained source. Lint and compiler commands
below are diagnostic tools, not required CI gates, a clean typecheck claim, or
permission to suppress the remaining debt. Existing test gates are unchanged.

## Install and run (Node 26 only)

From the checkout root:

```sh
npm ci --ignore-scripts
npm ci --prefix scripts/lint --ignore-scripts
node scripts/lint/run.mjs
node scripts/lint/run.mjs --format json
node scripts/lint/run.mjs --debug files
node scripts/lint/run.mjs --compiler --pretty false
```

The root install supplies the existing runtime dependencies; the separate locked
`scripts/lint/package.json` supplies development tools only. Its direct versions
are `@cloudflare/oxlint-config@0.2.0`, `oxlint@1.96.0`,
`tsrs@7.1.0-beta.tsrs8`, and `@types/node@26.6.11`. The official preset includes
`@nkzw/oxlint-config@4.1.0` transitively. No global tools or workspace/package-manager
migration are needed. Do not add these tools to the root package: that manifest
and lock are copied verbatim into immutable runtimes, whose installer includes dev
and optional dependencies. The tooling package is not in the runtime inventory.

The launcher anchors cwd at its checkout root, explicitly loads the configuration
from the tool package, and prepends its local `.bin` to PATH so Oxlint discovers
`tsrs-lint`. An absolute path to Oxlint alone is **not** sufficient for backend
discovery. From any cwd, use an absolute path to this launcher's `run.mjs`.
Forwarded source paths are interpreted relative to the checkout root, not the
caller's cwd; absolute paths are also accepted. `--compiler` must be the first
argument and invokes the same locked tsrs compiler with the root project.
Both commands retain their actual nonzero failure status. No autofix runs by default.

## Coverage and configuration

`scripts/lint/oxlint.config.ts` inherits the official preset's rules, severity,
plugins, test overrides and type-aware option without project rule overrides.
The launcher supplies one cwd-relative ignore for
`orchestrator/vendor/smol-toml/**`: those nine JavaScript files are unchanged
upstream distribution bytes with provenance in that directory's `UPSTREAM.md`.
The ignore is a launcher flag because config-file ignore patterns cannot escape
the nested configuration directory. The preset's node_modules ignore remains.

The default whole-file command scans all maintained standalone `.mts`, `.mjs`,
`.cjs` and other supported JS/TS files, including tests, helpers and fixtures. At
base `d136aa1`, all 393 maintained standalone files are selected, plus the new
configuration and launcher (395 total). No test/fixture exclusions or staged-only
baseline are used. HTML is not an Oxlint input: inline JavaScript in
`board/board.template.html` and `board/board-prototype.html` remains **uncovered**.
Embedded-script extraction or source splitting needs separate approval.

## Type inputs and limitations

Root `tsconfig.json` supplies meaningful Node 26 types to standalone source and
fixtures without changing runtime module resolution or dependencies. It uses
`NodeNext` module/moduleResolution, explicit Node types from
`scripts/lint/node_modules/@types`, `ESNext` target/library, imports with TypeScript
extensions, `strict: true` and `noEmit: true`. ESNext is the compiler's language/API
model, not proof that every future API works on Node 26. No browser DOM library is
added to the Node source project; inline browser scripts remain outside it.
The project includes `.mts`, `.mjs` and `.cjs` under cli, orchestrator, board and
scripts; `allowJs: true` supplies JS inputs, while `checkJs: false` does **not**
claim strict compiler checking of JavaScript. The Oxlint rules still scan JS.
The `.ts` tooling config is linted but is not a maintained runtime `.mts` input.
Imported files may enter the compiler graph independently of include/exclude;
the compiler follows upstream vendored imports without linting those vendor bytes.

There is no `skipLibCheck`, synthetic ambient module declaration, any shim, strictness
reduction, or rule suppression. Runtime packages resolve through the unchanged root
node_modules; Node declarations resolve through the explicit development type root.
Oxlint's inherited `typeAware` is not `typeCheck`. Run the separate compiler command
to see compiler diagnostics; it currently fails, as intended rather than hidden.

The initial Node 26 rebaseline reduced 46,581 errors to 18,199 errors, zero warnings,
without changing existing source. Diagnostics explicitly mentioning an error type
fell from 29,094 to 924. This is evidence of reduced missing-environment artifacts,
not 28,382 repaired runtime bugs. Substantial actual any/unknown/assertion and style
policy debt remains. The independent strict compiler reports 334 diagnostics:
27 unresolved flat-runtime relative imports from orchestrator into Board assets,
one upstream Sandcastle declaration import of missing `@standard-schema/spec`,
three reserved generic-arrow `.mts` syntax cases (TS7060), and 303 other typing
diagnostics. Flat-runtime renames/collisions mean a broad rootDirs mapping is not
assumed to model packaging correctly. Neither source rewrites nor dependency/type
shims are introduced to make this green.

## Next migration decision

First review the remaining type-resolution gaps separately from source debt. Then
approve small rule-by-rule cleanup slices and logging/API policy decisions with
behavior-appropriate tests. Do not treat every lint diagnostic as a runtime defect.
No full lint CI gate is enabled until a migration strategy is approved and its
actual whole-file result can be enforced honestly. No temporary rule disables,
warning-only success, formatter migration or Effect adoption are part of this
foundation. See [Testing](../TESTING.md) for the independent existing release gates.
