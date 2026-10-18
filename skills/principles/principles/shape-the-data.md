# shape-the-data

Name the data shape before you write logic. Encode the domain in a structure so illegal states do not compile and branches disappear.

**Why.** Scattered booleans, repeated shape assumptions and branches spread across files are accidental complexity. A structure that matches the domain deletes branches. Choosing it at write time is cheap. Recovering it later reads as a refactor and gets deferred.

## How to apply

- Write the core types first. Trace every access path and pick structures for the dominant one.
- Reach for a state machine over scattered booleans, a sum type over a bag of optional fields, a table or registry over branches in many files, and a reducer over ad hoc mutation.
- `{ completed: Bool, completedAt: Date? }` admits nonsense. Model `open | done(at)` instead.
- Types are constructions. A non-empty list is a head plus a rest, not a list with a length check.
- Brand primitives that mean different things. `NoteId` and `UserId` are not interchangeable strings.
- Organize modules by domain knowledge, not by phase. Execution order is not ownership.
- Parse at the boundary and trust the types inside. JSON, DB rows, deep links, launch args, push payloads, env vars and FFI input are untyped until parsed. Keep a pure core and a thin shell. Do not re-validate inside.
- Expose domain types across a boundary, never the wire, storage or framework types.
- Do not lie to the compiler. A cast or force-unwrap is a latent crash. Prove the fact or move the check to the boundary.
- Match exhaustively with no default arm, so a new variant fails the build where it needs handling.
- Strengthen a type only where partiality appears, such as a "can't happen" throw or a null check. Push that check into the type, then stop.
- Do not force an abstraction. If the shape is clear, local and unlikely to grow, keep the boring code.

## Per language

| | Sum type | Branded ID | Banned in core |
|---|---|---|---|
| Swift | enum with associated values | wrapper struct | `!`, `as!`, `try!` |
| Kotlin | sealed interface | `@JvmInline value class` | `!!`, unchecked `as` |
| Rust | enum with payloads | newtype | `unwrap`/`expect` outside startup |
| TypeScript | discriminated union | branded type | `as`, `any`, non-null `!` |

Syntax lives in `skills/swift/SKILL.md`, `skills/android/SKILL.md`, `skills/rust/SKILL.md` and `skills/typescript/SKILL.md`.

## Skipped when

An if/else, switch or when chain grows one more branch. A second boolean must stay in sync with the first. A cast or force-unwrap appears in core code. Modules are named load, validate, transform and save.
