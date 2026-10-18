# Visual parity

**You own pixel-exact equivalence. The baseline is the spec. You do not touch it.** Equivalence is an image diff, never a look.

1. Build the baseline before any change. A capture script screenshots every state of the component on the real surface against a fixed astack-mock scenario and a frozen clock (`--now`), `agent-device screenshot --normalize-status-bar` on iOS, and absolute dates in the Mock build. Same device, OS, appearance and text size every run. No baseline, no parity claim.
2. Hold the anti-shortcut rules. No harness edits, no baseline edits, no restructuring a component to make a diff pass. If the baseline looks wrong, stop and ask.
3. Migrate shared base components first as a blocking phase. Then one owner per component, each in its own worktree.
4. Diff each component against its baseline. A nonzero diff is a fail. Investigate the delta and repeat until it is zero.
5. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`) per component or per safe batch.

**Reply:** components migrated, the diff result for each, the harness path, what is left.
