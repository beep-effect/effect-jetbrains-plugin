package dev.effect.intellij.settings

enum class EffectBinaryMode {
    /** The exact `@effect/tsgo` version the workspace depends on, looked up on every server start. */
    WORKSPACE,
    LATEST,
    PINNED,
    MANUAL,
}
