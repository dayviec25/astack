# own-your-state

Give each concurrent actor its own write target. Make every mutation converge, whether it runs twice or crashes halfway.

**Why.** Concurrent writes to shared state cause intermittent races that are expensive to reproduce. Partial state from a crash turns every restart into a debugging session. Instructions and conventions are not concurrency control.

## How to apply

- Find the shared mutable state: files, branches, DB rows, state objects, devices.
- By default, remove the shared target. Each actor owns its own file, key, branch, worktree or directory, and results merge at read time. Two workers writing their own fields into one `state.json` still share it.
- Serialize only when one shared target is a real invariant, and do it structurally with a single-writer actor, sequential phases, a lock with stale detection, or compare-and-swap. "We need a lock" is a smell to check first.
- Ask three questions of every mutation. What happens if it runs twice? What if the last run crashed at any point? Does a rerun reach the same end state? If the answer depends on what was left behind, add a reconciliation step at startup.
- Start up convergently. Scan existing state, clean stale artifacts, adopt live ones. Compare by content, not by creation order.

## Mobile and Rust

- The local DB is the source of truth. The UI observes it and the network writes into it. Each table has one writer path.
- Swift uses an actor or a `@MainActor` model as the single writer. Kotlin uses one `StateFlow` owned by the ViewModel, with Room or SQLDelight as the writer. Rust prefers one owning object or a channel over `Arc<Mutex<_>>`.
- Migrations, `seed.sql`, offline sync queues and token registration converge on rerun.
- Parallel agents each get a worktree or a disjoint file set, and one simulator or emulator per lane. Delegation rules live in `skills/astack-mode/SKILL.md`.

## Skipped when

Two actors write one file, object or row. A seed or migration fails on its second run. A lock was added without asking whether the sharing was needed. Parallel lanes share one device.
