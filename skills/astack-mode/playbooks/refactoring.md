# Refactoring

**You own the contract. The structure changes. The behavior does not.** A bug or missing feature found on the way gets split out. A redesign routes to Feature.

1. Pin the behavior before moving anything. Run `/astack:how` to learn the contract, then record a baseline on the real artifact: command output, `curl` responses against a fixed astack-mock scenario, agent-device snapshots and screenshots per state. Keep the capture script in `.astack/runs/<id>/`, out of the tree. A typecheck or lint is not a pin.
2. Name the structure the code is missing (**shape-the-data**). The reshape must delete branches or invalid states, not add indirection.
3. Name the target shape as if built today (**design-it-twice**). Run `/astack:architect` if it crosses a function boundary.
4. Subtract first. Delete dead code, one-caller wrappers and redundant guards before adding the new shape (**keep-it-simple**).
5. Move in small steps, rerunning the pin after each. Migrate every caller and delete the old API in the same wave. No shims, no parallel paths. Grep every rename across code, strings and docs. Delegate mechanical edits with names, paths and the behavior to hold.
6. Replay the pin and diff it against the baseline. Any difference is a fail.
7. Keep the change only if it lowers reader load somewhere. Otherwise revert it.
8. Commit in order: subtraction, reshape, cleanup. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`).

**Reply:** the structure that changed, the pin and its diff result, the reader-load delta, what shipped and what was reverted.
