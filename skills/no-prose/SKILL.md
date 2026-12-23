---
name: no-prose
description: "Audit agent-facing prose, replace enforceable rules with types, lints, hooks and checks, and prune the rest by blinded ablation. Use for /no-prose, 'audit our agent instructions', or 'which of these skills earn their place'."
disable-model-invocation: true
---

# No prose

Audit the agent-facing text in scope. Replace every rule a machine can enforce with code. Keep only prose that proves its value under a blinded ablation.

Scope defaults to the repository root, or to the files and directories the caller names.

## 1. Inventory and classify

List every agent-facing file in scope: `AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `.claude/skills/`, a plugin's skills and agents, and architecture or spec docs. Record each file's byte size and the total, before and after. Classify each claim, not each file, as one of three kinds: restates code or types, mechanically enforceable, or a judgment call.

## 2. Enforce first, delete dead prose

Apply the Encode lessons section of `skills/principles/principles/build-the-lever.md` before ablating anything.

1. Delete claims that restate code, types, package scripts, or a rule that a linter, hook or compiler already enforces. Delete a rule that a second file repeats, and link to the first.
2. Turn each mechanically enforceable claim into a type, a lint whose error names the replacement, a hook, or a check script. Never a test (`skills/no-tests/SKILL.md`). Prove the check fails on a real violation, then delete the prose it replaces. Never leave prose beside its check.
3. Keep an operational, security or policy rule until real enforcing code exists and has run. A sketch of a check is not a check.
4. Shrink always-on files such as `AGENTS.md` and `CLAUDE.md` to the rules no check can catch. Task-specific judgment goes in a skill that loads on demand.

Stop here when nothing survives, or when the scope is one short file of guardrails no code can encode. Reply briefly and skip step 3.

## 3. Ablate what survives

Follow `skills/astack-mode/playbooks/eval.md` for blinding and grading.

1. Pick one or two real tasks from the repository, each with `must` or `mustNot` checks, plus one control case.
2. Fix the prune rule before any run. For example, drop the text unless the arm that has it beats the arm without it by `minDelta` with no control regression.
3. Run at least 3 replicates per arm on clean commits that differ only in the text under test. A skill that spawns no agents runs through the `astack:eval` workflow, whose two arms are with and without it. Text that changes how a lead session fans out (a mode, a router, a skill that spawns agents) needs whole sessions, because a Workflow agent cannot spawn agents. Run `claude -p` once per replicate with `--plugin-dir` set to each variant's checkout.
4. Read each run's transcript with `scripts/transcripts.mjs`. Separate files the agent opened from files that only sat in its context. Flag any read of git history, a sibling variant or another run.
5. Grade the diffs and built artifacts, never the agent's notes. Strip branch names and SHAs first.

## 4. Report and prune

1. Report the scorecard per arm: medians, spread across replicates, check pass rates, and bytes before and after.
2. List every file no run opened, every leak found, and each case where the extra text helped or hurt.
3. Delete what fails the prune rule. Never argue to keep prose that missed the bar.
4. Turn each failure that recurred across replicates into a type, lint, hook or check, not new prose.

**Reply:** bytes before and after, what was deleted and what now enforces it, the scorecard when step 3 ran, and what survived with its evidence.
