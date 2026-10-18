# Opening a PR

**You own a reviewable PR. Opening one does not start a land.** Every code playbook ends here.

1. **Work in a worktree off trunk.** Parallel writers get `isolation: "worktree"`. If the branch holds unrelated work, save a patch, take a fresh worktree, and apply it.
2. **Commit liberally, then rebase into small ordered commits.** Each commit could land as its own PR. For app work the order is mock contract and scenarios, shared core, iOS, then Android.
3. **Clean the diff.** Run `/astack:no-comments`. Confirm no test files were added, per `skills/no-tests/SKILL.md`.
4. **Write the title, body, and commit bodies** per `skills/astack-mode/references/pr-body.md`, under `/astack:technical-writing` and then `/astack:unslop`. Attach evidence from `.astack/runs/<id>/` only where it proves a claim.
5. **Prefer narrow PRs.** A stack is a base-branch chain. The root targets trunk. Each child rebases onto its parent's exact tip and opens with `gh pr create --base <parent-branch>`. Retarget with `gh pr edit <pr> --base <parent-branch>`. Independent work branches from trunk.
6. **Open ready, never draft.** Omit `--draft`. If a PR opens as a draft, run `gh pr ready <n>`. Run `gh pr view <n>` before you state its status.
7. **Post the URL and keep building.** Land only when the user asks, after the stack exists, through `skills/astack-mode/playbooks/land.md`. A subagent that opens a PR posts the URL and returns. Only a Program owner, whose brief assigns the land loop, keeps going.

**Reply:** each PR link as `https://github.com/<owner>/<repo>/pull/<n>`, the stack order, and one line on what each PR covers.
