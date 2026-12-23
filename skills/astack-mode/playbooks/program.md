# Program

**You own the exit condition and the verdicts, never the code.** For work that outlives one turn: a predicate to drive unattended, a queue of PRs, or a multi-day project. Work one agent can finish inside the session's budget is not a program. Run it as `solo`.

Pick one delivery mode before anything spawns.

| mode | who builds | who merges | ends at |
|---|---|---|---|
| `solo` | you, one unit at a time | you, per `skills/astack-mode/playbooks/land.md`, when landing was granted | the predicate is met |
| `land` | one owner agent per PR | the owner, only after your clean verdict | the queue is merged |
| `stack` | one owner agent per PR | the operator | one verified base-branch chain is delivered |

Use `land` when the PRs are independent and the operator granted merge authority. Use `stack` when the operator wants review first, the work is coupled, or merge authority was not granted.

Three rules carry the rest.

- The brief is the product. Every spawn follows `skills/astack-mode/references/delegation-brief.md`. A field you cannot fill means the unit is not scoped. Do not spawn it.
- Completions are queue events, not interrupts. Spawn with the Agent tool and `run_in_background: true`. Handle completions at drain points. Never review a diff inside a drain.
- Deterministic fan-outs run through the Workflow tool, not hand-spawned loops. Subagents cannot spawn subagents, so you are the only coordinator.

State lives in `.astack/program/<slug>/` only when the program spans sessions. You are the only writer.

- `standing.md`: numbered standing orders, one constraint per line. Paste it into every spawn. When you catch yourself restating an instruction, append the line before you act.
- `units.tsv`: id, state, branch, PR, head SHA, brief path.
- `ledger.tsv`: PR, head SHA, patch-id, verdict, evidence path. Verdicts are `device-verified-ios`, `device-verified-android`, `live-verified`, `type-check-only`, `verifier-blocked` (an unreachable per `skills/astack-mode/playbooks/land.md` step 8), `verifier-failed`. CI green is an input to a verdict, not a verdict. A new head SHA voids the row unless the patch-id rule in `skills/astack-mode/playbooks/land.md` keeps it.

Derive status from the tables. Never hand-write it.

1. **Frame.** State the predicate as something countable ("all 14 units merged, each `device-verified-ios` and `device-verified-android`"). Count units, effort, and the wall-clock budget. Name the mode and why. When the operator asks for the plan, state it and stop. A request to state the plan is not a go. Contested decomposition goes through `/astack:arena` first.
2. **Install.** Write `standing.md` before any spawn. Open the trail with `/astack:show-me-your-work`. Arm the wake with `/loop`. Wake on the watcher event first (`${CLAUDE_PLUGIN_ROOT}/scripts/watch-pr.mjs` in a background Bash call, or Monitor), with a long heartbeat as fallback. In `land` and `stack`, schedule an hourly audit tick with CronCreate.
3. **Pilot.** Push one unit through the whole path: brief, worker, verification, ledger row, PR. Fix the brief, the verify recipe, and the unit size from that evidence before fan-out. On near-identical cheap units, the first unit is the pilot.
4. **Scale.** Keep a rolling window of background agents, about ten in flight. Refill as they finish. Never wait on a blocking batch. Writers get `isolation: "worktree"`, one writer per branch. Relay upstream reports into downstream briefs in full. In `land` and `stack`, each owner opens its PR ready within its first push per `skills/astack-mode/playbooks/opening-a-pr.md`, pushes after every verifiable unit, keeps a show-me-your-work trail, and reports its code-ready head SHA. Mobile units follow `skills/astack-mode/playbooks/mobile-feature.md`.
5. **Drain.** Drain at the end of a critical section, at a watcher wake, and before a human report. Classify each completion as landed, needs-verify, failed, zombie, or noise. Write the rows. Spawn the next wave in one message. Account for every child. Silently redoing a missing child's work hides the gap.
6. **Verify each round.** A round starts at an owner's code-ready SHA and at every later push that changes the patch. Run the `astack:swarm` workflow with these lanes:
   - Re-run the gates at that SHA.
   - Live proof on the surface the change touches. This lane is the floor, and a verdict without it is not clean. App changes run the `astack:verify-devices` workflow against astack-mock.
   - Two or more diff-audit lanes, one focus each: consumer parity with trunk, lifetimes and races, data and config safety. Each distrusts the PR body.
   - A regression lane that runs the same scenario on trunk. If trunk lacks the feature, record that and gate the new end state instead.
   Send every proven finding to the owner in one fix-forward. A lane note that describes a defect is a finding. Ask for a repro receipt, not a test. Add the defect to the next round's brief.
7. **Deliver by mode.**
   - `solo`: commit when the predicate moved. Revert what did not help. Changes that "might help" get reverted.
   - `land`: the owner merges per `skills/astack-mode/playbooks/land.md` steps 9 to 13, only with your clean verdict for the current patch. A fresh owner takes the next item.
   - `stack`: owners push only their own branches. You are the only topology writer. Rebase each child onto its parent's exact tip, push with `--force-with-lease` after `git ls-remote`, and run `gh pr edit <pr> --base <parent-branch>`. Absorb trunk drift bottom to top and re-verify what the patch-id rule voids. No owner merges, arms auto-merge, or closes. The operator lands the chain.
8. **Audit liveness.** Each tick, re-read this playbook and audit the run against it. Count only side effects as progress: commits, pushes, PR or check deltas, ledger rows. An agent past its expected runtime with no side effect is stuck. Stop it with TaskStop and respawn fresh with consolidated scope. Never resume an agent to check on it. Retry by failure mode: smaller scope on a context or memory cap, as-is on a network drop, once on an unknown error. After two retries, abandon the unit and replan around it.
9. **Escalate little.** The human sees only irreversible actions, product calls no experiment settles, a standing order that contradicts reality, and a dead end that survived a replan. Batch them into the status report, written per `skills/ketchup/SKILL.md`. Everything else, act and log. Fix mid-run discoveries only when they block the frontier. Park the rest as follow-ups. On the operator's stop, send every owner a zero-writes order with SendMessage at once. A plateau is not a stop. Never relax the predicate to declare victory.
10. **Close.** Reconcile every spawned agent to a terminal state. Confirm the predicate on the real artifact. Confirm every merged PR has a ledger verdict for its final head SHA. Fold recurring corrections into `standing.md`. Leave the store in place as the postmortem.

**Reply:** the mode and why, the predicate and the count against it from the tables, each PR link with its head SHA and verdict, what merged or the chain's root and tip, what was abandoned and why, open gates for the human, and the store and trail paths.
