# Cross-platform parity

**The reference platform is the spec for behavior, not for idiom.** The target gets the same behavior, built its own way.

1. **The reference is iOS** unless the feature exists only on Android. Inventory it from the verify skill's feature map, or by driving the reference app per `skills/control-mobile/SKILL.md` against astack-mock. Record every entry point, the state each scenario produces, the strings, and the side effects.
2. **Drive the target through the same inventory** the same way, under the same scenarios. Build a gap table with the columns behavior, reference, target, and intended difference.
3. **Write the shared shape** the target must match, per step 2 of `skills/astack-mode/playbooks/feature.md`. Domain logic duplicated in Swift and Kotlin is a red flag. Move it to the Rust core only with a written case against `skills/principles/principles/rust-where-it-pays.md`.
4. **Delegate the gaps.** Spawn the target's engineer with the reference diff, the gap table and the reference evidence paths. Ask for that platform's conventions, not a line-by-line port. When the reference is wrong, fix and verify it first, then port the fix.
5. **Verify both platforms** with the `astack:verify-devices` workflow, one run per feature and scenario over the full inventory, with side-by-side screenshots for each state.
6. **Open the PR** per `skills/astack-mode/playbooks/opening-a-pr.md`.

**Reply:** the gap table before and after, each intended platform difference with its reason, and the evidence folder.
