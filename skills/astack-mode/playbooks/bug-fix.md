# Bug fix

**You own this fix. Plan, review, verify.** Delegate the hunt and the fix. Stay in the lead.

Every shipped line traces to runtime evidence. A change that "might help" is a hypothesis and does not ship. When evidence refutes a hypothesis, revert what it motivated.

1. Capture a failing repro artifact yourself, on the surface the bug lives on. Pick the cheapest that shows it: an agent-device recording plus `wait`/`get` output for an app, a `curl` against astack-mock (`skills/astack-mock/SKILL.md`) for an API, the exact command and output for a CLI. Save it under `.astack/runs/<id>/`. Never write a failing test. If it won't fire, pin the mock scenario, freeze the clock with `--now`, or instrument until it does. Ask the human only with a specific reason the surface cannot reach it.
2. On a mobile bug, run the same steps on the other platform. Both fail points at the shared layer first: the mock response, the Rust core, the shared model.
3. Separate the layers before guessing. Read `/__mock/requests`, the device logs and the screen state. Decide which layer owns the fault: backend, Rust core, native view or OS. A bug that appears after restart points at stale state first: app container, simulator, DerivedData, Gradle caches.
4. Binary-search the cause. Seed hypotheses with `/astack:how` and `/astack:why`. Take the split that cuts the most space, get runtime evidence, eliminate. Add logging rather than guess. Confirm the mechanism before planning the fix (**fix-root-causes**).
5. Plan the fix at the root. Run `/astack:architect` if it crosses a function boundary. Delegate to the agent that owns the layer, per the Delegation table in `skills/astack-mode/SKILL.md`. A fix in shared code needs proof on every consumer.
6. Rerun the step 1 repro on the same surface and steps. It now passes. For an app, `astack:device-verifier` confirms the fix. A bug on both apps is fixed and verified on iOS first, then ported per the mobile row of the Non-negotiables in `skills/astack-mode/SKILL.md`.
7. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`). The failing and passing artifacts go in the Verification section.

**Reply:** what broke, the root cause and the layer that owned it, the fix, and the failing-then-passing repro output pasted verbatim, per platform.
