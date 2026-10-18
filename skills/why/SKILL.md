---
name: why
description: "Use for 'why does X work this way', 'why did we pick Y', design rationale, regressions, postmortems, or where a threshold came from. Searches git and gh history plus any connected tracker, docs, chat or error MCP, and returns a cited, confidence-tiered answer. Use how for runtime behavior."
disable-model-invocation: true
---

# Why

Find the forces that gave code its shape. `how` says what code does. `why` says why it is that way.

Work as a careful investigator. Every claim follows `references/epistemics.md`. Roles, spawning and presenting follow `skills/astack-mode/references/fan-out.md`.

1. **Target and question.** Name the code and what is being asked: rationale, tradeoff, motivating edge case, external constraint, dead code, or a history sweep. If the target is vague, guess from context, state the guess, and go.
2. **Code anchor.** Build it inline before any spawn:
   ```bash
   git blame -L <start>,<end> <file>
   git log --follow --oneline -20 -- <file>
   git log -1 --format=%B <sha>
   gh pr view <n> --json title,body,author,createdAt,mergedAt,labels,closingIssuesReferences,comments,reviews
   ```
   Collect files with line ranges, symbols, commits, PR numbers from `(#1234)` subjects, and ticket ids.
3. **Investigators.** The default roster is one source-control investigator over git and `gh`. Add one investigator per evidence category that has a connected MCP (check the tool list, `ToolSearch`, or `claude mcp list`). Categories and their playbooks are in `references/sources.md`. One source per investigator. Each gets `references/investigator-prompt.md`, its category section from `references/sources.md`, the anchor and the question. Spawn them in one message.
4. **Synthesize.** One synthesizer gets every finding, the anchor, the question, `references/epistemics.md` and `references/synthesizer-prompt.md`.
5. **Present** without touching the confidence language. If the question precedes a change, add a Preserve / Change / Avoid / Risk list built from the findings.

A trivial target whose PR body holds the full answer can be answered inline after step 2. Say so.

Trace back past the latest commit. The current shape is usually many decisions stacked up, and the newest one is rarely the whole reason.

**Reply:** the synthesizer's output, then the constraint list when a change is next.
