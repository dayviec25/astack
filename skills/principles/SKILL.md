---
name: principles
description: astack engineering principles index. Read when naming a data shape, sizing a diff, deduplicating, setting a perf budget, adding Rust, designing, debugging, verifying on device, building a script, sharing state, or citing a principle by name.
disable-model-invocation: true
---

# Principles

This file is the only index. Each body lives in `principles/<name>.md`.

1. Read this index at the start of any task.
2. Read a principle's file in full this session before you apply or cite it.
3. In the reply, name each principle that shaped a decision and the choice it changed. A citation with no decision behind it is a name-drop.
4. A principle's name in a prompt is a steering handle. Read that file and apply it.
5. Reviewers grade from the diff and the evidence, not from the citation. The skip-detector column is what they look for.

| Principle | Applies when | Skipped when |
|---|---|---|
| [keep-it-simple](principles/keep-it-simple.md) | Sizing a diff, refactoring, adding a layer, flag or adapter, replacing an internal API | The diff adds a layer, flag or wrapper and deletes nothing, or old and new paths both remain |
| [dry-the-decision](principles/dry-the-decision.md) | A constant, enum, schema, rule or algorithm is needed in a second place or on a second platform | The same literal, enum, shape or rule is hand-written in two files or on two platforms |
| [shape-the-data](principles/shape-the-data.md) | Before writing any logic. Stateful code, heavy branching, parsing external input | An if/else or switch grows one more branch, a second boolean must stay in sync, or a cast or force-unwrap appears in core code |
| [performance-first](principles/performance-first.md) | Planning a feature on a hot surface, reporting a number, claiming a speedup | A perf claim has no run count, spread or named limiter, or a number came from a debug build |
| [rust-where-it-pays](principles/rust-where-it-pays.md) | Considering shared logic across platforms, a CPU-bound hot path, or a Rust core | The same algorithm exists in Swift and Kotlin, Rust wraps glue or CRUD, or FFI is called per item in a loop |
| [design-it-twice](principles/design-it-twice.md) | Adding a requirement to an existing design, or a novel UI or architecture with no precedent | A requirement is bolted on as a special case, or a novel design ships with one variant tried |
| [experience-first](principles/experience-first.md) | Product, UX or scope tradeoffs, API shape for a colleague | An empty, error or loading state is missing or never driven, or a feature does not serve the core loop |
| [prove-it-on-device](principles/prove-it-on-device.md) | Before calling anything done, and before any fix | "Done" rests on a build, typecheck or self-report, or a fix has no captured before-repro |
| [fix-root-causes](principles/fix-root-causes.md) | Debugging, crashes, flaky behavior, a second failed fix | A guard silences the symptom at the crash site, or a third fix assumes the same premise |
| [build-the-lever](principles/build-the-lever.md) | Any non-trivial edit, migration, analysis or check, or a correction you have seen before | It is cited but no script, codemod, generator or check is in the diff, or a rule appears as text a second time |
| [own-your-state](principles/own-your-state.md) | Concurrent writers, parallel agents, retries, migrations, seed scripts, offline sync | Two actors write one file, object or row, or a seed or migration fails on its second run |
