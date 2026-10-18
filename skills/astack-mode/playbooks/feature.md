# Feature

**You own the design. Plan, review, verify.** Delegate implementation. Stay in the lead.

1. Run `/astack:how` over the affected subsystem and name the platform scope.
2. Name the data shape once, before any logic (**shape-the-data**): the API model, one closed state type with loading, content, empty and error, and the user events. Name the budgets the feature touches per **performance-first** (cold start, frame time, main thread, payload). When `skills/rust-core/SKILL.md` is in play, write it as Rust types and let UniFFI and wasm-bindgen generate the platform models. Otherwise every platform gets the same written shape. Run `/astack:architect` when the shape crosses a function boundary.
3. Write the throughput checkpoint as four todo items. One that does not apply stays as `n/a: <reason>`.
   - **Blocking first steps.** The shape, the mock contract and the Rust core land before fan-out.
   - **Independent workstreams.** Disjoint files, platforms or layers run in parallel.
   - **Shared mutable state.** Split the target so each agent owns its own files (**own-your-state**). Serialize only for a real invariant.
   - **Smallest safe decomposition.** If one agent is best, say why.
4. Pick the mock scenario. Add or extend `mock/openapi.yaml` and a scenario under `mock/scenarios/<name>/` that covers the happy, empty and error states, per `skills/astack-mock/SKILL.md`.
5. Fan out per the Delegation table in `skills/astack-mode/SKILL.md`: `astack:rust-engineer` for the core, then the apps iOS first per `skills/astack-mode/playbooks/mobile-feature.md`, `astack:astack-agent` for backend and web. Each brief follows `skills/astack-mode/references/delegation-brief.md` and carries the shape, the scenario, the IDs to add and the verify steps. When several valid implementations exist, delegate through `/astack:arena`. Port a change to a shared type or component to every consumer.
6. Review each diff against its platform skill and the shape. Reject drift between platforms.
7. Verify on the real surface per the Verification section in `skills/astack-mode/SKILL.md`. Apps go to `astack:device-verifier` against the chosen scenario.
8. If the design is contested, run `/astack:interrogate`.
9. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`).

Code-coupled work goes to one owner with the checkpoint inline. Parent-level fan-out is for slices that produce independent artifacts.

**Reply:** what you built, the data shape, what you chose and why, the throughput checkpoint, a verdict per platform with evidence paths, open decisions.
