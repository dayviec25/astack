# rust-where-it-pays

Default to native code. Move logic into a shared Rust core only when Rust pays for its build time, binary size and FFI cost.

**Why.** A Rust layer adds a toolchain, bindings and a boundary to every change. It wins on hot paths and on logic that must behave the same everywhere. It loses on glue.

## Rust pays when one of these holds

- A profile shows a CPU or memory hot path where Swift or Kotlin is measurably slower. Typical cases are parsing large inputs, diff and merge, sync and CRDTs, crypto, search, compression and media processing.
- Logic must behave identically on two or more platforms and divergence is a real bug. Typical cases are sync protocol, conflict resolution, rules engines, validation and offline queue semantics.
- A mature Rust library exists and porting it twice would cost more.

## Keep it native when

- It is UI, navigation, view state or a platform API such as camera, notifications, auth sessions, billing, HealthKit or widgets.
- It is thin CRUD over HTTP and SQLite.
- The team touches it weekly and nobody owns Rust.

## How to apply

- Write the justification and follow the boundary rules in `skills/rust-core/SKILL.md`.
- The core owns the shared data shape. Swift, Kotlin and TypeScript use the generated types, per [dry-the-decision](dry-the-decision.md).
- Count FFI serialization and binary size against the budgets in [performance-first](performance-first.md). Measure before and after porting.
- Crate rules live in `skills/rust/SKILL.md`.

## Skipped when

The same algorithm is written in Swift and in Kotlin. Rust wraps glue or CRUD. FFI is called once per item in a loop. A core exists with no written reason.
