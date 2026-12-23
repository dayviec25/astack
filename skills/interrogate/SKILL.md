---
name: interrogate
description: "Use for 'interrogate', 'adversarial review', 'multi-model review', 'challenge this', 'stress test this code', 'find blind spots', 'tear this apart'. Adversaries try to break a change or design, and only findings proven by a run survive."
disable-model-invocation: true
---

# Interrogate

Adversaries try to break a change or a design. A finding survives only when a run proves it. The deliverable is the verified findings. Do not apply fixes.

1. **Scope.** Use the files or diff the user names. Otherwise take the branch diff from its merge base through the working tree. A worktree starts at `HEAD`, so save uncommitted work with `git diff HEAD > <absolute path>` and list untracked files by absolute path.
2. **Intent.** Restate it per `skills/in-your-own-words/SKILL.md`, from the user's message, the commits and the PR body. Ask before spawning when it is unclear.
3. **Adversaries.** Spawn the seats in one message per `skills/astack-mode/references/fan-out.md` (Diversity): writer-role seats with `isolation: "worktree"` on `opus` and `sonnet`, plus a `codex exec` seat when available. Every seat gets the scope, the intent, the patch path and this brief:

   > Break this change. Apply the patch first if one is named. Prove each finding with a run against the real code: a repro script, a command and its output, or a device drive against astack-mock that shows the wrong behavior. For a design or plan, run a prototype or probe the current tree. Keep repros in your own worktree and add no test files. Report your worktree path, then each finding with a title, the exact command, the output it printed, and the output the intent requires. Leave out anything you did not run. That covers style, naming, structure, and risks that need a future change to matter. No findings is a valid result.

4. **Verify.** Rerun each finding's command yourself in the seat's worktree. A device finding goes to `astack:device-verifier` instead. Keep a finding when the output shows the failure and the failure breaks the intent. Drop the rest. Merge findings that share a root cause.

**Reply:**

- **Intent.** The restatement.
- **Seats.** One line per seat: model, findings reported, findings kept.
- **Findings.** For each verified finding: the command, its output, how it breaks the intent, and the seats that found it. Say "no verified findings" when none survive.
- **Dropped.** Per seat, the count dropped and why.
