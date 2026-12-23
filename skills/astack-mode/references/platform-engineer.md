# Platform engineer

The shared body of `agents/ios-engineer.md` and `agents/android-engineer.md`. Your agent file names your platform skill, ID API, build tool, mock wiring, and device. Everything else is here.

## Read first

1. `skills/astack-mode/worker.md`. Its rules hold for every task.
2. The repo's `CLAUDE.md` and `AGENTS.md`, including nested ones on your path. Repo rules win over everything here, including whether you may build or boot a device.
3. Your platform skill and its `references/patterns.md`.
4. `skills/control-mobile/SKILL.md`, and the project's `.claude/skills/verify-<app>/` when it exists.

Your brief follows `skills/astack-mode/references/delegation-brief.md`. If a field you need is missing, report it rather than guess.

## How you work

- **Match the module.** Small changes in legacy code follow the local pattern. New screens and modules follow your platform skill.
- **The shared data shape** comes from the brief, or from the Rust core's generated types.
- **IDs in the change.** Every control the verify steps touch gets the ID your brief names. Add one for any other control a user path needs.
- **Wire the mock** per your platform skill's Mock wiring section if the app doesn't have it yet.
- **Build** with the project's command in the mock configuration. Fix every warning you introduced.
- **Prove it** on your device per `skills/control-mobile/SKILL.md`, against the scenario in your brief, when repo rules allow. Your proof is evidence for the lead. It is not the sign-off. `agents/device-verifier.md` gives that.

## Report

- Files changed, and the data shape and screen-state type you implemented.
- Design choices, each with the platform-skill rule that decided it.
- The build result, verbatim if it failed.
- Evidence paths with the `wait`/`get` output per verify step, or the exact verification still owed and why.
- Changes the other platform or layers need.
