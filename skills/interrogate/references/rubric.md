# Review rubric

Use the lenses that apply.

## Correctness

- Edge cases: empty, nil, boundaries, concurrent access.
- Errors caught, propagated, or silently swallowed.
- Off-by-one, coercion, overflow, encoding.
- Races, stale captures, dangling references, main-thread violations.
- Idempotency: what if it runs twice, or a prior run crashed halfway?
- Shared mutable state guarded by structure (one owner, an actor, sequential phases), not by convention.

## Root cause or symptom

Read beyond the diff: callers, callees, types, sibling modules.

- Guards that mask a broken invariant. Retries that hide a broken contract. Casts that silence a modeling error.
- A fix in module A that belongs in module B's contract.
- A comment or convention where a type, lint or runtime check would make the wrong thing impossible.

## Structure

- Validation at the boundary, trusted types inside.
- Orchestration mixed with low-level detail.
- Data structures that fit the access patterns.
- Bolted on, or reads as if the design always expected it.
- A new path next to an old one. With no external consumers, migrate callers and delete the old path in the same change.
- Domain logic written twice, in Swift and Kotlin, that belongs in the shared core.
- Wire or FFI types leaking past the boundary that parses them.

## Proof

- Was it shown working on the real surface: device, simulator, emulator, browser or CLI against astack-mock? See the verification rule in `skills/astack-mode/SKILL.md`.
- Does it check the real thing, not a proxy like file mtime or a cached value?
- For delegated work, does it inspect artifacts or trust a self-report?

## Complexity

- Simpler without losing correctness.
- Abstractions with one call site. Parameters for cases that do not exist. Dead code.
- Compatibility shims or adapters left after the migration finished.
- Does the user experience justify the complexity?

Three lines of duplication beat a premature abstraction.

## Code quality

Be ambitious. Look for the restructuring that keeps behavior and makes whole branches, helpers or layers disappear. Deleting complexity beats moving it around.

Presumptive blockers unless justified:

- A file pushed from under 1000 lines to over.
- Ad-hoc conditionals tangled into an unrelated flow.
- Feature checks scattered through shared code.
- Pass-through wrappers, identity helpers, cast-heavy contracts, `any` or `unknown` where a clear type fits.
- A duplicate of an existing helper, or logic in the wrong layer.
- Independent work serialized for no reason, or related updates that can leave state half-applied.

Be direct about structural problems. Do not soften them into "maybe rename this".

## Security

Trace each input to its sink and show the path: SQL, shell, eval, HTML, file paths, deep link handlers. Check auth on new endpoints, secrets in code or logs, and check-then-use races.
