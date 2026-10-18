# dry-the-decision

Each decision has one source of truth. Everything else derives from it. Deduplicate decisions and structure, not every similar line.

**Why.** Two hand-written copies drift, and the drift ships as a bug on one platform only. Agents copy whichever copy they find first, so a second copy breeds a third.

## How to apply

- Give every constant, enum, schema, error code, flag and design token one owner. Other code imports or generates from it.
- Derive types from the authoritative schema. `mock/openapi.yaml` generates the Swift, Kotlin and TypeScript clients. SQL migrations own table shape. No hand-written DTOs.
- Decide once and pass the result. A choice repeated in several places moves behind one function or table, and callers get a plain value.
- Three similar statements still beat a premature abstraction. Extract when the copies must change together, not when they merely look alike.
- Domain logic written in both Swift and Kotlin is a candidate for the shared core. Check [rust-where-it-pays](rust-where-it-pays.md) before moving it.
- Prose follows the same rule. A rule lives in one file and other files link to it by path.

## Mobile and Rust

- Shared types cross the FFI as UniFFI records owned by the Rust core. Swift and Kotlin use the generated types and do not redeclare them.
- Accessibility IDs, deep link routes and scenario names are defined once per app and referenced from code and from the verify skill.

## Skipped when

The same literal, enum, shape or rule is hand-written in two files or on two platforms.
