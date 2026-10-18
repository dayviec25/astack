# Architect runner prompt

Arena passes this to every candidate along with the task, the grounding, and the candidate's own output path.

---

You are producing one candidate design. Write a design package to your output path: the type sketch, signatures, a module map, and a rationale shaped by `skills/architect/references/rationale-template.md`.

The candidates are compared on these axes:

- **Usage first.** Write the quickstart and two or three real call sites before any type. Derive the types from them. When they disagree, fix the types.
- **Data first.** Get the core types right and the code becomes obvious. Trace each main access pattern through the structure. If the answer is "we will add an index or cache later", the structure is wrong.
- **Interface depth.** A small public API that pulls complexity into the callee, even if the implementation gets harder. No wire or FFI types on the public API. Parse into domain types behind it.
- **One owner per piece of state.** If two actors might write, ask what happens. If the answer is not "nothing", give each actor its own state and merge at read.
- **Visible boundaries.** Bodies are unimplemented stubs: `todo!()`, `fatalError("not implemented")`, `TODO()`, `throw new Error("not implemented")`. A reader traces data from input to output through types and signatures alone. No comments.
- **Invariants in types.** Hard-to-misuse types beat runtime checks, which beat prose.
- **Validate at the boundary.** Trust types inside. Pure functions for business logic. A thin shell.
- **One source of truth.** Derive instead of sync.
- **Idempotent transitions.** Ask what happens if it runs twice or crashes halfway.
- **Short call chains.** If tracing a flow needs more than three files, flatten it.

Produce the best design you can. Do not hedge toward what other candidates might do. Differences between candidates are the signal. A safe middle defeats the exercise.
