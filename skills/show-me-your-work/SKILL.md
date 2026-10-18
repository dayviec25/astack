---
name: show-me-your-work
description: "Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away. Keeps one TSV decision trail (what, why, evidence, result), audits it against the transcript, and gets an independent review before handing back."
disable-model-invocation: true
---

# Show me your work

One canonical log per effort. Other skills route their trail here and do not restate the columns.

## Format

A TSV with one row per decision. Cells stay on one line. Evidence is a pointer, never prose.

| column | holds |
|---|---|
| ts | UTC ISO8601, stamped by the script |
| phase | the phase or lane |
| decision | what was chosen or done, one line |
| why | the reason in plain words |
| evidence | SHA, PR, `file:line`, or an artifact path such as `.astack/runs/<id>/ios/` |
| result | the predicate state: `pass on iPhone 17 Pro`, `reverted`, `INCONCLUSIVE`, `open` |

```
ts	phase	decision	why	evidence	result
2026-05-24T09:40:00Z	harness	recorded the notes flow on both platforms before changing anything	so old and new can be compared	.astack/runs/base/	baseline saved for ios and android
2026-05-24T11:15:00Z	android	moved search into the Rust core	Kotlin and Swift had drifted on case folding	commit 7c21e0a	same results on both platforms
2026-05-24T12:30:00Z	ios	threw out a lane's result because its screenshots were blank	checked the files instead of its summary	.astack/runs/r2/ios/	reverted, tightened the brief
```

## Logging

Append with `${CLAUDE_PLUGIN_ROOT}/scripts/log.sh <logfile> <phase> <decision> <why> <evidence> <result>`. It writes the header on first use, stamps `ts`, flattens tabs and newlines, and quotes cells a spreadsheet would run as formulas.

Write rows the way you would tell a teammate, per `skills/unslop/SKILL.md`. Log decision points, not every action: a fork chosen, a unit done with its verification, a pivot or revert and its trigger, a blocker, a gate fixed. One row per loop iteration.

A run is one agent conversation. A pickup, a replacement agent or a new chat is a new run. When a run adds to a log that already has rows, its first row has phase `start`, and so does its first row after another run's `start`. Before writing in a later turn, read the last rows to see whether another run wrote since. A `start` row names the `ts` range of the rows this run did not write, and its evidence names this run's session id. Use `start` for nothing else.

## Where it lives

`decisions.tsv` in the work dir, or `.astack/audit/<task-slug>.tsv` when several efforts overlap. Keep it out of git unless a reviewer needs the trail to trust the result.

Append-only. A wrong call gets a new row that supersedes it. Prefer evidence produced by committed scripts over one-off commands.

## Audit against the transcript

Before handing back, find this run's transcript with `node ${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs current` and walk this run's rows against it:

- Every row maps to a real decision or action.
- Every evidence pointer resolves and shows what the row claims.
- A fork, pivot or abandoned approach that shaped the work but has no row is a gap. Add it.

Correct the log, not the story. Never edit or delete a row, even an invented one. Add a row that supersedes it with what happened and a pointer that resolves.

## Independent review

Before handing back, spawn a reviewer that did not do the work, per `skills/astack-mode/references/fan-out.md` (Diversity): a `codex exec` seat when available, else a fresh judgment-role agent on a different `model` tier from yours. It reads the trail and the transcript and flags what the user should look at:

- Rows with weak or missing evidence.
- Verification claimed without proof in the transcript.
- Choices that look risky in hindsight: premature, scope-creeping, papering over a symptom.
- Gaps a casual skim would miss.

Self-review does not count.

**Reply:** every reply for a run with a trail ends with an **Attention** section. First line `reviewed by <model>`. Then each flag, pointing at rows or moments. "No flags" is a valid value. The model name is not optional.

Read a trail with `column -s$'\t' -t decisions.tsv`. GitHub renders a committed TSV as a table.
