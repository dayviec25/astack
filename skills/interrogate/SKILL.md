---
name: interrogate
description: "Use for 'interrogate', 'adversarial review', 'multi-model review', 'challenge this', 'stress test this code', 'find blind spots', 'tear this apart'. Independent reviewers attack a change, then you sort their findings into a verdict."
disable-model-invocation: true
---

# Interrogate

Independent reviewers attack the same change with the same prompt. The signal comes from independent seats, not assigned personas. The deliverable is a verdict. Do not apply changes.

1. **Scope.** Use the files or diff the user names. On a branch, `git diff <base>...HEAD`. Package the diff plus the context files a reviewer needs.
2. **Intent.** Write one paragraph from the user's message, commits, PR body and code. If unsure, ask before spawning.
3. **Reviewers.** Spawn the seats in one message per `skills/astack-mode/references/fan-out.md` (Diversity): judgment-role seats on `opus` and `sonnet`, plus a `codex exec` seat when available. Each gets `references/reviewer-prompt.md` filled with the intent, the diff and `references/rubric.md`.
4. **Synthesize.** Parse every finding. Merge duplicates and note which seats raised each. Findings from 2 or more seats are the strongest signal. Note where seats contradict each other.
5. **Judge.** You are the lead, a pragmatic senior engineer, not an aggregator. Apply `references/lead-judgment.md` and sort every finding into Act on, Consider, Noted or Dismissed, each with its seats and a one-line reason.

**Reply:**

- **Intent.** The paragraph.
- **Reviewers.** One line per seat: model, finding count.
- **Act on.** What should change, which seats, why it matters. At most 5.
- **Consider.** Real points with a tradeoff.
- **Noted.** Valid, low priority.
- **Dismissed.** Each with its reason.
- **Agreement map.** Where seats agreed and diverged, and what that says.
