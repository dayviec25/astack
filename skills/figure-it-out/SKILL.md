---
name: figure-it-out
description: "Use for /figure-it-out, 'figure it out', a large migration, an ambitious cross-platform change, work reviewed after stepping away, or when no narrower playbook fits. Designs an auditable run as a Workflow script with one lane per platform, then executes it."
disable-model-invocation: true
---

# Figure it out

When no playbook fits, design one. The first deliverable is the workflow itself: phases that scale rigor to the task, a hypothesis loop, and a decision trail a human can audit later.

Open a TodoWrite list. The first item is reading the Principles section of `skills/astack-mode/SKILL.md`. Then add the phases below.

## A. Frame

Ground first with `skills/how/SKILL.md`. Do not start the run until you can state:

- Done, as a falsifiable predicate on the real product, per `skills/principles/principles/prove-it-on-device.md`.
- Scope, counted: units, platforms touched (iOS, Android, web, Rust core, mock), rough effort, blockers grounding found.
- Rigor, biased high. One-way doors and wide blast radius get more. Reversible low-stakes steps get less. Rigor is gates and artifacts, not effort.

Show the framing and tradeoffs before a long run. Reversible work proceeds. A multi-hour run earns one checkpoint.

## B. Design the workflow

1. Cut the work into atomic units that land on their own. Riskiest unknown first. Data shape, mock contract and verification harness before features, per `skills/principles/principles/shape-the-data.md`.
2. Build the harness before the change, with the baseline captured from the current state, so every check reads as old value vs new value. For apps, that means an astack-mock scenario and an agent-device flow per platform.
3. Run `skills/architect/SKILL.md` only for one-way-door design calls. Skip it when the shape is already concrete. A second arena over a settled design is waste, per `skills/principles/principles/keep-it-simple.md`.
4. Fan out only across seams. A seam is a set of files no other lane writes. The usual lanes are one per platform: Rust core, iOS, Android, web, mock. Shared shape lands first. The iOS lane then runs and verifies before the Android lane starts, per the mobile row of the Non-negotiables in `skills/astack-mode/SKILL.md`. Other lanes run in parallel. Each writing lane gets `isolation: "worktree"`.
5. Write the design as a Workflow script: `export const meta` with one phase per stage, `pipeline` over units, `agent()` per lane with `agentType` (`astack:rust-engineer`, `astack:ios-engineer`, `astack:android-engineer`, `astack:astack-agent`), and a judge stage per unit using `astack:device-verifier` or `astack:scout`, never the author. Reuse `astack:swarm` or `astack:verify-devices` with `workflow('astack:swarm', args)` where they fit. Lanes return a schema with evidence paths.
6. The phase list and the script are what the human reviews.

Then add the designed steps to the todo list between C and D.

## C. Run the loop

Each unit is an experiment: hypothesis, smallest change, measure against the predicate on the real artifact, keep if it advanced, revert if not. Verify each unit before starting the next.

- Inspect the artifact, never a self-report. When something passes too easily, suspect the observation before the system.
- If a worker games the gate, reset it and harden the brief. If the gate is wrong, fix the gate in its own change.
- Verdicts follow the verification rule in `skills/astack-mode/SKILL.md`. Do not hide a negative.

## D. Keep the audit trail

Log through `skills/show-me-your-work/SKILL.md` as each step lands, not at the end. This work is usually big enough to commit the trail with the PR.

## E. Verify and hand back

Check the whole against the A predicate on the real product on both platforms, not just the harness. Turn any correction you made twice into a gate, a check or a script, per `skills/principles/principles/build-the-lever.md`.

**Reply:** the designed playbook and script path, the rigor level and why, the trail path, what is verified against the predicate with evidence, and what is open.
