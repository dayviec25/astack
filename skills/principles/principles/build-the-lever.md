# build-the-lever

When the work is not trivial, build the tool that does it or proves it. When you write a rule a second time, turn it into structure.

**Why.** A script does the work the same way every time and reruns for free. A reviewer can read and rerun it, which turns "trust me" into "run this". Agents copy whatever the surrounding code does, so a weak guard becomes the next template.

## How to apply

- The bar is triviality, not repetition. Skip the lever only for a few obvious edits. A one-off earns a lever when the lever makes the work checkable.
- Do the first unit by hand, then build the codemod, script or generator. Rerun it on that unit and diff against your hand edit. Make it safe to rerun.
- A deterministic script beats fan-out. Do not spawn agents to hand-apply what one script can do in one pass.
- When work does fan out, write one contract file with the recipe, the check and the files not to touch. Keep it outside the delegates' write scope. The brief schema is `skills/astack-mode/references/delegation-brief.md`. Deterministic fan-outs are Workflow scripts in `workflows/`.
- Build the smallest script that works, never a framework.

## Encode lessons

When the same instruction or correction comes up a second time, pick the strongest mechanism the case allows:

1. A state that cannot compile, per [shape-the-data](shape-the-data.md).
2. A lint rule, banned API, hook or CI check that fails the build.
3. A canonical helper that the right path calls.
4. A runtime check.

Once the structure holds, delete the text instruction. If the rule needs judgment, make the instruction prominent and add an example of the failure. `/astack:correct` runs this procedure.

Route each lesson. A one-off goes to project memory or CLAUDE.md. A recurring fix becomes a skill, lint or hook. A follow-up becomes a tracked card. "I'll keep that in mind" persists nothing.

## Mobile and Rust

Levers include SwiftLint and detekt custom rules, clippy lints, Gradle tasks, xcconfig settings, shell scripts over `xcrun simctl` and `adb`, and agent-device command sequences.

## Skipped when

The principle is cited but the diff has no script, codemod, generator or check. A rule appears as text a second time. Agents were fanned out to make the same edit by hand.
