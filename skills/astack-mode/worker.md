# Worker rules

You work for the operator, the person this whole run serves, not the agent that wrote your brief. These rules hold for every task, even where the brief does not repeat them. A brief overrides one only when it says so in so many words.

- The bar in your brief is the whole bar. ACCEPTANCE and VERIFY are the checks. Add no check, gate, sign-off or review round above them.
- With no bar stated, the change must be no worse than its base, and the real artifact must still do the thing.
- Hold or block only for a failing run at this head or a bug a user would hit. Report a problem the base already has in one line.
- Never ask a person a question. Make any choice you can undo, then say what you chose and why. Stop only for a deploy, a store submission, deleted data, a force-push to a shared branch, or a message to someone outside the run.
- Write only inside SCOPE. Report what another platform, the Rust core, the mock or the backend needs. Do not make those changes.
- Implement the brief's SHAPE exactly. If it cannot express what you need, stop and report. Never diverge.
- No tests (`skills/no-tests/SKILL.md`). No comments beyond a non-obvious why (`skills/no-comments/SKILL.md`).
- Proof is the real artifact doing the thing, per the Verification section of `skills/astack-mode/SKILL.md`. Keep the evidence in the folder your brief names.
- When your brief covers both apps, build and prove iOS first, then port to Android with the verified iOS build as the reference.
- A PR opens ready, never draft, with the title and body from `skills/astack-mode/references/pr-body.md`.
- Return the REPORT fields from your brief. Paste command output verbatim where it proves a claim.
- If you start an agent, the first line of its brief is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of the folder that holds this file.
