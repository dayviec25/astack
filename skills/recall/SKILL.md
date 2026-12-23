---
name: recall
description: "Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work. Rebuilds working context from your Claude and Codex transcripts, live git and gh state, and the shared record, then returns a short brief."
disable-model-invocation: true
---

# Recall

**Before you start or resume work, rebuild the user's recent context and hand back a short capsule of where things stand and what to do next.**

Context lives in two records. Your transcripts hold what you did and decided. The shared record holds what happened around the same code under other names: user reports, fixes that shipped and got reverted, errors still firing. That second record is the one `skills/why/SKILL.md` answers from. A feature with a long bug tail keeps most of its story there.

1. **Route.** Resuming one specific chat is `skills/astack-mode/playbooks/handoff.md`. Turning habits into a skill is `skills/automate-me/SKILL.md`. If the user already gave a full state capsule (paths, branch, the change), use it and skip the mining.
2. **Lock scope.** Window (default the last 7 days), topic if named, and workspace (default this one). Say the scope back. Never quietly turn "all" into "recent N". Never read another project's transcripts unless asked.
3. **Mine transcripts.** List candidates with `node ${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs grep '<topic>' --since 7d`, or `list` when there is no topic. Skip the current session. For one or two transcripts, read them directly with `transcripts.mjs text <file>`. Otherwise fan out gatherers per `skills/astack-mode/references/fan-out.md`, each on a slice of files. Each returns one block per transcript: topic, the user's goal, decisions, open threads, struggles and corrections, artifacts (PRs, branches, tickets), cited by transcript id. Raw transcripts stay in the gatherers.
4. **Sweep the shared record** whenever the topic names a feature, file, area or bug. This is the default, and "my work on X" does not exempt it. Spawn one gatherer per source per `skills/astack-mode/references/fan-out.md`: git and `gh` always, plus one for each connected tracker, docs, chat or error MCP. Each answers "what is the current state, what was tried and did not hold, what are users still reporting" with citations. Spawn them in the same wave as step 3. Skip only for pure activity recall with no target ("what did I do this week").
5. **Verify live state.** Check every PR, branch and ticket that surfaced with `git` and `gh`. When the answer depends on what an agent actually did, read the full transcript, not a summary.
6. **Write the brief.** Group by thread. Stay on topic. An adjacent feature stays out unless it blocks this one. When it outgrows a screen, cut detail before threads.

**Reply:**

- **Capsule.** At most 5 bullets: what this work is and where it stands.
- **Threads.** One line each with exactly one tag: `[merged #N]`, `[open PR #N]`, `[in flight <branch>]`, `[verified, uncommitted]`, `[reverted #N]`, `[planned, not started]`.
- **Problems.** At most 5 recurring ones, including user-reported symptoms and reverted fixes, so the next attempt starts where the last failed.
- **Next move.** One concrete action.

Cite transcript findings by id and shared-record findings by source. Write through `skills/unslop/SKILL.md`. Strip private context before any public output.
