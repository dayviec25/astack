# keep-it-simple

Get the most result from the least code. Delete before you add. Converge on the end state.

**Why.** Every layer, flag and adapter is one more thing the next reader traces and the next agent copies. Removing first leaves less to break and usually makes the next design obvious.

## How to apply

- Subtract first. Remove dead code, stubs, redundant validators and speculative guards before you build. Design for observed usage, not imagined edge cases.
- Make the smallest diff that solves the problem. Fewer lines beat tidy boilerplate.
- Keep the call chain flat. If "where does X come from?" takes more than three files or 30 seconds to answer, flatten it. A rich interface that hides real work is not a deep chain.
- Collapse wrappers with one caller, interfaces with one implementation, and layers that repeat the same methods and arguments.
- Shrink state scope. Prefer returns over mutation, locals over fields, fields over globals. Derive a value instead of syncing two copies.
- Question signal threading. When a new flag must pass through types, schemas and pipelines, look for a direct path first.
- When a new internal API exists, migrate every caller and delete the old one in the same change. No compatibility shims for internal callers. An adapter you cannot avoid gets a removal date.
- In a planned rewrite, breakage between phases is fine when it is planned and reversible. Run full verification at the end.
- Before adding a layer or a piece of state, ask whether it removes at least as much load somewhere else.

## Mobile and Rust

- No UseCase or Manager class that forwards to a repository. Add one only when it holds real logic.
- The mock build swaps the base URL, not an implementation. Do not add a protocol or interface just so the mock can plug in.
- Rust has no trait with one impl and no generic with one instantiation.

## Skipped when

The diff adds a layer, flag, wrapper or adapter and deletes nothing. Old and new paths both exist after the change.
