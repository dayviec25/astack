# Delegation brief

The one brief schema for every subagent and every Workflow lane. The brief is the product. A worker cannot ask you a question, so a vague brief fails quietly. A missing field means you do not spawn.

The first line of every brief is `Read <root>/skills/astack-mode/worker.md before anything else.`, with `<root>` the absolute astack root. That file holds the rules every worker follows, so a brief does not repeat them.

```
GOAL        one sentence, the outcome, executable by a stranger with no chat access
SCOPE       paths it may write, paths it may not, its own worktree or branch
CONTEXT     file and PR pointers; upstream reports pasted in full when this unit depends on them
SHAPE       the data shape to implement exactly: Rust types, or the written model every platform shares
SCENARIO    the astack-mock scenario and launch args, or n/a
ACCEPTANCE  checkable criteria, one per line; the stable IDs to add
VERIFY      exact commands, or the device steps and the evidence folder .astack/runs/<id>/<platform>/
TIMEBOX     a runtime cap; on expiry, return partial findings and stop
FORBIDDEN   bans specific to this unit, or none
REPORT      status, branch, head SHA, files changed, what you actually ran with its output,
            evidence paths, deviations, cross-layer changes needed, follow-ups
STANDING    the human's standing orders, verbatim
```

- Size the brief to the unit. A one-file edit gets one line per field.
- Point at files. Never paste code the worker can read.
- ACCEPTANCE and VERIFY are the whole bar. A worker adds no check above them, so write every check you want there.
- A dependency is a context relay. Paste the upstream report, not a summary of it.
- A verifier's brief names the build, the platforms, the entry points and the expected end state, and never the author's claims.
