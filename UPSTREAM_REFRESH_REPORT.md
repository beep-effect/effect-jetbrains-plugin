# Upstream refresh — 2026-12-28

Based on main at `53c2134f` after PR #86. The [reference inventory](docs/reference-sources.md) records
the full detached source pins. Counts compare main's pins to those commits.

| Reference | Main pin | Current | Commits | Changed paths | Decision |
| --- | --- | --- | ---: | ---: | --- |
| Effect tsgo | 925aef92 | 937ce624 (`@effect/tsgo@0.80.0`) | 4 | 67 | Update schema, rule snapshot and probes |
| Effect v4 | aa180fa0 | 7c014315 (main; npm `latest` is 4.2.2) | 186 | 1049 | Validate runtime keys and wire behavior against published 4.2.2 |
| VS Code extension | 64631d41 | 64631d41 | 0 | 0 | No debugger or instrumentation change |
| Zed extension | 0c4f302c | 0c4f302c | 0 | 0 | No launcher change |
| Language service | cb91d700 | cb91d700 | 0 | 0 | No historical schema change |
| IntelliJ template | a283cf8f | a283cf8f | 0 | 0 | No scaffolding change |

Kickoff targets: `@effect/tsgo` `latest` 0.80.0 (tag `937ce624`, published 2026-12-24), `effect` `latest`
4.2.2 (tag `41ae3ce3`, published 2026-12-23), `typescript` `latest` 7.1.2, WebStorm 2026.2.7
(`262.13339.20`) and 2026.3.2 (`263.9005.87`), IntelliJ IDEA Ultimate 2026.3.2 (`263.9005.84`).
TypeScript and the JetBrains targets are the same as on 2026-12-21.

## Plugin changes

- **New `WORKSPACE` binary mode.** `PINNED` keeps the version it was given, so the IDE falls
  behind when the workspace upgrades. In one real project it still ran 0.74.1 with 0.80.0 installed. `WORKSPACE` reads the
  exact version from `node_modules` or `package.json` on every server start and then uses the existing
  managed download, integrity check and TypeScript git-head match. It does not run anything from
  `node_modules`: package managers lay that directory out differently, `effect-tsgo patch` rewrites
  files in it, and on Windows a running executable would block the next install. Without a version it
  fails before any network request. The default stays `MANUAL`.
- **Version hint on the settings page.** It names the version `WORKSPACE` found, or says that the
  `PINNED` version is not one the workspace uses.
- **Settings page width.** Three things made the page wider than the dialog: long paths in the status line
  and the version picker, comments below second-column fields, and Swing separators, which report their
  current width as their minimum, so the page never got narrower after it had been wide. In the real
  2026.3 theme the page now asks for 531 px in `WORKSPACE` mode. A test lays the page out at 1200 px,
  requires its width to go back afterwards, compares a short path with a 440-character one, and checks
  that the comment does not start in the second column. It fails without the separator fix or with a
  second-column comment.
- **Picked packages.** `Select Pinned Package…` added its package to the detected versions, which the new
  hint would have reported as the workspace version. Review on PR #87 found this; they are now separate.

## Compiler and runtime

### tsgo 0.79.0 → 0.80.0

- `schema.json` and the 160 rule names are identical. The bundled schema only moves its version.
- `lib/upstream.json` is identical on all seven platform tarballs. TypeScript, tsrs and tsgolint builds are
  the same as in 0.79.0; Oxlint 1.99.0 replaces 1.97.0. Linux ARM still ships no tsrs or tsgolint.
  Managed selection needs no change.
- The server recognizes functions whose pipeable form is generic over the container, such as
  `Array.flatMap` and `Chunk.map`, as pipe steps (tsgo #1235). `missedPipeableOpportunity` therefore reports
  more nested calls, and `missingPipeableSignature` accepts such overloads. Both rules are off by
  default. The plugin displays and applies what the server sends, so it needs no change.
- Upstream `main` is four commits ahead at `5fa15bcd` (0.80.1, not on npm at the check): an
  `unnecessaryTypeofType` false positive (#1242), the setup command's tsconfig picker (#1241) and an
  upstream bump.

### Effect 4.2.1 → 4.2.2

Between the two source pins `devtools/`, `Metric.ts`, `Fiber.ts`, `internal/core.ts`, `internal/context.ts`
and `internal/tracer.ts` are unchanged. `Context.ts`, `Tracer.ts` and `internal/effect.ts` changed.
The fiber cache and context fields that the instrumentation reads are still there. `Tracer.ignoreError`,
which the previous report listed as unreleased on main, moved to upstream's `v4/next-minor` branch. The
injected runtime probe passes on 4.0.0-rc.112, 4.0.0-rc.115, 4.0.1, 4.0.5, 4.1.2, 4.2.0, 4.2.1 and 4.2.2.

## Build targets

No newer WebStorm or IntelliJ IDEA release than on 2026-12-21, so the compile and verifier targets
stay. Java-WebSocket 1.6.1 came in with PR #86.

## Real-binary evidence

Manual editor and debugger checks remain separate. Use the
[smoke checklist](src/test/testData/fixtures/runtime/smoke-app/SMOKE_CHECKLIST.md).

All five LSP lanes passed with workspace `typescript@7.1.2` and `effect@4.2.2` against every Linux x64
compiler in `@effect/tsgo-linux-x64@0.80.0`: `lib/tsc` (7.1.2), 7.0.2, 7.1.0-beta, 7.1.1-rc,
7.2.0-dev.20261217.1, and tsrs 7.1.0 and 7.1.0-rc.5. The existing lanes also passed against `lib/tsc`
before any fixture change. The new fixture case applies the pipe rewrite to an `Array.flatMap` call
without new errors and expects no report on a call whose pipe form would lose its non-empty type. The
same case fails against the 0.79.0 `lib/tsc`. The stable CLI and LSP agreed on 67 diagnostic
occurrences across five workspaces.

## Local verification

| Local command or check | Exit | Evidence |
| --- | ---: | --- |
| `./gradlew clean check buildPlugin` at `95c291fe` | 0 | 295 tests on 262 |
| `./gradlew testIdeVerifierWebStorm` | 0 | 176 tests on 263, now including the settings tests |
| `./gradlew verifyPlugin` | 0 | All three verifier targets Compatible |
| `./gradlew qodanaScan` from a clean worktree with a separate project cache | 0 | 0 problems; Gradle import log 28,454,427 bytes |
| Node LSP matrix, diagnostics CLI, parity tests and instrumentation | 0 | All executables and runtime versions above passed |
| `unzip -tq` on the ZIP and its 11 nested JARs | 0 | No archive errors |

### Sandbox IDE run

WebStorm 2026.3.2 and 2026.2.7 ran in sandboxes on a virtual display with the smoke app, `@effect/tsgo@0.80.0`
installed, `WORKSPACE` mode, and a leftover `pinnedVersion` of 0.74.1. Both downloaded and started the
managed 0.80.0 server. The 2026.3.2 editor showed its Effect diagnostics. The settings page was opened in both. In 2026.3.2
`PINNED` with 0.74.1 showed the workspace version hint, `Select Pinned Package…` was fully visible, and
expanding the advanced language-server section did not widen the page. No SEVERE log entry in either IDE contains a plugin
frame. The 2026.2.7 run came before the comments were wrapped at 60 characters, and both runs came
before the picked-package fix. The runs were ended by closing the IDE, not by a timeout. They do not
replace the smoke checklist: quick fixes, the Layer graph, Dev Tools and the paused debugger were not exercised.

### Distribution receipt

The local build at `95c291fe` is `build/distributions/effect-jetbrains-plugin-0.1.17.zip` relative to the
repository root: 5,530,706 bytes, SHA-256
`ebe59d4b84cd414ff7fcb00779b0c5b7169910f26c4df523689b3ccf1fca3c16`. The descriptor declares
`dev.effect.jetbrains` 0.1.17 for builds 262 through 263.*, and the bundled schema matches the published
0.80.0 file. The build is installed in the local
WebStorm 2026.3, and the installed files match the ZIP. The manual smoke checklist has not been run yet.
