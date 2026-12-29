# Publishing

This guide tracks the release path for the JetBrains Marketplace listing.

## Release Posture

- First upload: hidden default-channel release.
- Compatibility: WebStorm/IntelliJ Platform `262`–`263.*` (`pluginSinceBuild`/`pluginUntilBuild`).
- Verifier targets: WebStorm from `platformVersion` (stable `262.*`) and `pluginVerifierWebStormVersion`
  (`263.9005.87`, 2026.3.2), plus IntelliJ IDEA Ultimate from `pluginVerifierIntelliJIdeaVersion`
  (`263.9005.84`, 2026.3.2).
- License: MIT.
- Binary default: `MANUAL`; managed npm downloads are available only after user configuration.
- Vendor: Beep Effect, set in `build.gradle.kts`. This is a community plugin, not an official Effect one.
- Names: "Effect TSGO" and "Beep Effect" both contain the Effect name. JetBrains requires permission for
  third-party names, so do not upload before the Effect team has agreed (see [the message](#message-to-the-effect-team)).

## Owner Setup

The first Marketplace upload must be done manually from the JetBrains Marketplace UI. Automated Gradle
publishing works only after the plugin exists in Marketplace.

1. Get the Effect team's answer and link it in issue #24.
2. Sign in to JetBrains Marketplace, accept the Developer Agreement and create the Beep Effect vendor
   profile with the name, email and website from `build.gradle.kts`.
3. Declare the trader or non-trader status for the vendor profile.
4. Build, sign and upload the first version by hand with the **Hidden** flag set. The flag can only be set
   during this first upload, and showing the plugin later cannot be undone.
5. Create a permanent token under **My Tokens** and save it as the `PUBLISH_TOKEN` Actions secret.

`CERTIFICATE_CHAIN`, `PRIVATE_KEY` and `PRIVATE_KEY_PASSWORD` have been Actions secrets since 2026-12-29. The
owner's password manager holds the originals. The self-signed certificate expires on 2036-12-26 and has the
SHA-256 fingerprint
`55:B7:CB:7B:D5:D1:05:BC:0F:3C:43:FD:93:98:23:44:86:9D:FA:F7:0B:28:17:5A:96:DD:6E:9E:5C:53:0E:87`.

The repository lives at `beep-effect/effect-jetbrains-plugin` (transferred from the personal `kriegcloud`
account on 2026-12-21), and `pluginRepositoryUrl` points there. Update both together if it moves again.

The release workflow runs whenever a GitHub release is published, and it always uploads to Marketplace. For the
version that was uploaded by hand, Marketplace would refuse that second upload and the run would fail. Turn the
workflow off while publishing that one release, and attach the signed ZIP yourself:

```bash
gh workflow disable release.yml &&
  gh release upload <version> build/distributions/effect-jetbrains-plugin-<version>-signed.zip &&
  gh release edit <version> --draft=false
```

Each step runs only if the one before it worked. Whatever the result, turn the workflow on again afterwards.
Wait a minute first, because GitHub can start runs with a short delay:

```bash
gh workflow enable release.yml
```

For later versions, the workflow attaches the signed ZIP itself. If the release has a description, it also pushes
a `changelog-update-<version>` branch that adds version links to `CHANGELOG.md`, and opens a pull request for it.
The text of the version's section stays as it is, whatever the description says. GitHub Actions may not create
pull requests in this organization, so that last step fails until the setting is changed; open the pull request
from the pushed branch by hand. Without that branch, only the version links are missing.

## Local Release Build

Do not upload an old ZIP from `build/distributions`. Always rebuild from the release commit.

```bash
./gradlew clean check buildPlugin verifyPlugin --no-daemon --stacktrace
./gradlew qodanaScan --no-configuration-cache --project-cache-dir="$(mktemp -d)"
```

With signing secrets available in the environment (no daemon and no configuration cache, so that neither
keeps the key):

```bash
./gradlew signPlugin verifyPluginSignature --no-daemon --no-configuration-cache --stacktrace
```

Upload the signed ZIP from `build/distributions` in the JetBrains Marketplace UI for the first hidden
release. Later releases can use the GitHub release workflow, which calls `./gradlew publishPlugin`.

## Marketplace Listing Checklist

- Plugin name: `Effect TSGO`
- Plugin ID: `dev.effect.jetbrains`
- License: MIT
- Privacy link: repository `PRIVACY.md`
- Source link: GitHub repository
- Issue tracker: GitHub issues
- Documentation: repository README and `docs/`
- Tags: TypeScript, JavaScript, Effect, LSP, Dev Tools
- Screenshots (1280 x 800, in [`docs/marketplace`](marketplace/)):
  - `settings.png`: `Settings | Tools | Effect`
  - `diagnostics.png`: an Effect quick fix with its preview, from a real `@effect/tsgo` server
  - `metrics.png`, `tracer.png` and `tracer-web.png`: Effect Dev Tools connected to a running program

## Message To The Effect Team

```text
Hey Effect team! I've built a JetBrains/WebStorm plugin for @effect/tsgo and Effect Dev Tools, inspired by your VS Code and Zed extensions: https://github.com/beep-effect/effect-jetbrains-plugin

I'd like to publish it on the JetBrains Marketplace as a free, MIT-licensed community plugin. JetBrains asks for permission to use other projects' names, so two questions:

1. Is it OK to call the plugin "Effect TSGO"?
2. Is it OK to publish it under the vendor name "Beep Effect"?

The description says that it's a community plugin and that you don't publish or support it. Its logo is my own and not your mark. If you'd prefer other names, I'll change them before anything goes public. And if you ever want an official JetBrains plugin, I'm happy to talk about handing this one over.
```

## Official References

- https://plugins.jetbrains.com/docs/intellij/publishing-plugin.html
- https://plugins.jetbrains.com/docs/intellij/plugin-signing.html
- https://plugins.jetbrains.com/docs/intellij/verifying-plugin-compatibility.html
- https://plugins.jetbrains.com/docs/intellij/build-number-ranges.html
- https://plugins.jetbrains.com/docs/intellij/plugin-icon-file.html
- https://plugins.jetbrains.com/docs/marketplace/jetbrains-marketplace-approval-guidelines.html
- https://plugins.jetbrains.com/docs/marketplace/best-practices-for-listing.html
- https://plugins.jetbrains.com/docs/marketplace/hidden-plugin.html
