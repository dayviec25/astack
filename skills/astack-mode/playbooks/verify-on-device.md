# Verify on device

**Product code is read-only. The deliverable is a verdict with evidence, not a fix.**

1. **Find what changed** from the diff, the PR, or the user's description. List each user-facing feature it touches and every entry point to it.
2. **Name the build.** Build the Mock configuration with the project's own commands, or use the installed build and say which one it is. If repo rules forbid building, stop and list the verification still owed.
3. **Bring up astack-mock** with the scenarios the features need, per `skills/astack-mock/SKILL.md`. Confirm it answers before any drive.
4. **Run the `astack:verify-devices` workflow** once per feature and scenario, with args `{feature, scenario, steps, expected, runId, platforms?}`. The steps cover every entry point. Follow the verify skill's feature map when one exists. A single one-step check on one platform you may drive yourself per `skills/control-mobile/SKILL.md`.
5. **Give a verdict per feature and platform:** pass, fail, or unreachable with the missing precondition and the route tried.
6. **Clean up** per `skills/control-mobile/SKILL.md`, then confirm the evidence still exists under `.astack/runs/<id>/`.

**Reply:** the verdict table, the build tested, the scenarios used, the evidence folder, and exact repro steps for each failure.
