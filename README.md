# Effect TSGO for JetBrains

<!-- Plugin description -->
Effect language server and runtime Dev Tools for WebStorm 2026.2 and 2026.3.

- Diagnostics, quick fixes, completion and hovers from `@effect/tsgo`, started directly with `--lsp --stdio`
- An `Effect Dev Tools` window with runtime clients, metrics and a tracer, served from your own machine
- Debugger help for Effect programs: attach guidance, best-effort snapshots of fibers, spans and context in
  paused sessions, and opt-in Node.js instrumentation

You choose the `@effect/tsgo` binary yourself. The plugin downloads one from npm only after you select a
managed mode.

This is a community plugin. The Effect team does not publish or support it.
[Report an issue](https://github.com/beep-effect/effect-jetbrains-plugin/issues) or read the
[privacy notes](https://github.com/beep-effect/effect-jetbrains-plugin/blob/main/PRIVACY.md).
<!-- Plugin description end -->

## Overview

Effect TSGO for JetBrains brings `@effect/tsgo` into JetBrains IDEs and adds a local
`Effect Dev Tools` tool window for runtime clients, metrics, and tracer data.

The current plugin baseline is:

- Project-scoped Effect settings at `Settings | Tools | Effect`
- Direct binary launch through `@effect/tsgo --lsp --stdio`
- `MANUAL` binary mode by default, plus opt-in managed `WORKSPACE`, `LATEST` and `PINNED` modes
- An LSP widget for status, restart, logs, settings, and tool-window focus
- Runtime `Effect Dev Tools` tabs for `Clients`, `Metrics`, `Tracer`, and `Debug`
  surface

## Current Status

| Area | Status | Notes |
| --- | --- | --- |
| Core LSP wiring | Implemented | Direct binary launch, project settings, workspace/config passthrough, and widget actions are in place. |
| Editor features | Implemented | Diagnostics, code actions, completion, hover, inlay hints, symbols, and hover-based layer graph links are the intended supported surface; fuller real-IDE smoke evidence remains follow-up work. |
| Runtime Dev Tools | Implemented | Runtime server, client selection, metrics polling, tracer streaming, reset flows, and empty/error states are present. |
| Debugger surfaces | Adapted | The `Debug` tab can attach to the current session, render best-effort Context/Span/Fiber/Breakpoint trees for paused instrumented sessions, reveal source locations, toggle pause-on-defects, interrupt fibers, and inject Node.js instrumentation. |
| Advanced tracer / JCEF | Adapted | The Swing tracer is the guaranteed baseline; a capability-gated JCEF tracer tab is shown when supported. |
| Local Mermaid graph action | Experimental | Editor/Tools action opens local `.mmd` source from a Layer hover link (`noExternal=false`, `mermaidProvider="mermaid.live"`); rendered preview and manual IDE validation remain separate checks. |
| Supported-IDE manual editor smoke | Pending evidence | WebStorm sandbox boot and Plugin Verifier coverage are in place; recorded manual editor smoke remains follow-up work. |

## Supported IDEs

| IDE | Status | Notes |
| --- | --- | --- |
| WebStorm `2026.2` (stable) | Primary target | The compile target is the pinned `262.13339.20` stable build; `runIde` and verifier coverage run against it. |
| WebStorm `2026.3` | Primary target | Plugin Verifier and the `runIdeVerifierWebStorm` sandbox target the pinned `263.9005.87` build (2026.3.2). |
| IntelliJ IDEA Ultimate `2026.3` | Secondary target | Plugin Verifier targets the pinned `263.9005.84` IDEA build (2026.3.2). |
| Unified PyCharm `2025.1+` | Later target | Not a current compatibility promise. |
| IntelliJ IDEA Community Edition | Unsupported | JetBrains public LSP support is out of scope here. |
| Android Studio | Unsupported | Not a supported target for this plugin. |

Verifier pins must track the current release because bundled libraries can change within a platform
line. WebStorm `263.4732.34` changed the lsp4j diagnostic-message API and exposed a highlighting
failure in 0.1.6; 0.1.7 adds a reflection-based accessor for both library versions. The
[refresh report](UPSTREAM_REFRESH_REPORT.md) records the actual verification results and remaining
evidence gaps for the build.

## Quick Start

1. Build the plugin ZIP:

   ```bash
   ./gradlew build
   ```

   The Gradle build uses a Java 25 toolchain for the 2026.2 platform classfile level.

2. Install the plugin from disk in a supported JetBrains IDE using the artifact in
   `build/distributions/`. For local WebStorm smoke testing, close WebStorm and run:

   ```bash
   scripts/install-local-webstorm-plugin.sh --product WebStorm2026.3
   ```

   The helper installs the latest built ZIP into the local JetBrains plugin directory, removes stale
   cached ZIPs, and clears a local Settings Sync disabled marker for `dev.effect.jetbrains`. Without
   `--product` it targets the config directory named by the JetBrains Toolbox WebStorm install
   (`product-info.json` → `dataDirectoryName`), falling back to `WebStorm2026.2`.
3. Restart the IDE when prompted so the LSP and tool-window extension points are registered at
   startup.
4. Open `Settings | Tools | Effect` and provide an executable native `tsgo` path in `MANUAL` mode.
   Managed modes are available when you want the plugin to contact npm and download a platform package
   for you: `WORKSPACE` follows the `@effect/tsgo` version the project depends on, `LATEST` follows
   npm, and `PINNED` keeps one version.
5. Open a supported TypeScript or JavaScript file: `.ts`, `.tsx`, `.cts`, `.mts`, `.js`, `.jsx`, `.cjs`, or `.mjs`.
6. Confirm the Effect LSP widget reaches `Running`, then open `Effect Dev Tools` if you want
   runtime metrics or tracer data.

The plugin launches `@effect/tsgo` directly. It does not patch JetBrains-managed or project-managed
TypeScript binaries.

## Documentation

- [Documentation hub](docs/README.md)
- [Getting started](docs/getting-started.md)
- [Usage guide](docs/usage.md)
- [VS Code and Zed parity matrix](docs/parity-matrix.md)
- [Troubleshooting](docs/troubleshooting.md)
- [Development guide](docs/development.md)
- [Publishing guide](docs/publishing.md)
- [Reference sources](docs/reference-sources.md)
- [Privacy](PRIVACY.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

## Verification

The repository currently uses these primary validation commands:

```bash
./gradlew build
./gradlew check
timeout 90s ./gradlew runIde
timeout 90s ./gradlew runIdeVerifierWebStorm
./gradlew verifyPlugin
node scripts/verify-real-tsgo-lsp.mjs --binary /path/to/native/tsc
node scripts/verify-instrumentation.mjs
```

The shipped artifact is intended for the WebStorm/IntelliJ Platform `262.*` and `263.*` build lines
(`sinceBuild` `262`, `untilBuild` `263.*`). Recorded
real-binary LSP smoke exists for the checked-in fixtures; full manual IDE/editor smoke and broader
semantic coverage remain follow-up validation items.

The recorded native LSP smoke uses `@effect/tsgo@0.80.0`, `typescript@7.1.2`, and
`effect@4.2.2`. A new case applies `missedPipeableOpportunity` to an `Array.flatMap` call, which the
server recognizes since 0.80.0. All five lanes pass against every packaged TypeScript compiler and the Effect-patched Rust TypeScript port, tsrs.
tsrs can be tried through `MANUAL` mode; it is not a managed selection. Directive completion covers
all 160 published rules.

The instrumentation verifier reuses the repository's
[`runtime smoke app`](src/test/testData/fixtures/runtime/smoke-app/) to check real Effect runtimes
before and after the rc.113 fiber-cache change. Its
[`SMOKE_CHECKLIST.md`](src/test/testData/fixtures/runtime/smoke-app/SMOKE_CHECKLIST.md) covers the
user-run editor, DevTools, and paused-debugger pass. See the [development guide](docs/development.md)
for both probe commands and fixture setup, and the [usage guide](docs/usage.md#current-tsgo-smoke-targets)
for upstream `diagnostics --list-files`, corrected rule metadata, and preset behavior. Oxlint and
tsgolint remain upstream-managed package contents only.

## Development

Contributor-facing notes live in [docs/development.md](docs/development.md). The implementation
specs that shaped the current plugin live under [`specs/`](specs/README.md).
