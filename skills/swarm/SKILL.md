---
name: swarm
description: "Use for /swarm, 'swarm this', parallel coverage, races, gauntlets, verification lanes, or exploring several options at once. Fans out N lanes from one brief schema and reduces them to one verdict."
disable-model-invocation: true
---

# Swarm

N parallel lanes. They cover separate slices, race the same brief, or both. `workflows/swarm.js` spawns them, retries malformed reports once, and reduces everything to one verdict. You frame it and report it.

## 1. Frame

1. State the done predicate and what the swarm returns.
2. Pick the shape. `partition` splits the work into slices. `race` runs identical briefs. `mixed` races lanes that share a `slice`. For race or mixed, declare the rule before spawning: `first-pass` (first PASS in lane order), `rank-all`, or `best-of`.
3. Set N from the user or the shape. Lanes run up to the Workflow concurrency cap and queue past it.
4. Write each lane's brief per `skills/astack-mode/references/delegation-brief.md`. Every brief stands alone: goal, scope, its slice or arm, how to verify, what to report. A lane that writes gets its own output path or `isolate: true`. A lane that verifies or measures names the exact SHAs and the method (sample count, what one sample is, order), passed as `require`.
5. Pick the agent per lane. `astack:astack-agent` writes. `astack:scout` reads. `astack:device-verifier` drives a simulator or emulator, one device per lane.

## 2. Run

Run the `astack:swarm` workflow per `skills/astack-mode/references/fan-out.md` (Deterministic fan-outs) with args:

```json
{ "goal": "...", "shape": "partition", "rule": "best-of",
  "require": { "shas": ["<sha>"], "method": "..." },
  "lanes": [ { "id": "ios", "slice": "ios", "brief": "...", "agentType": "astack:device-verifier", "model": "sonnet", "isolate": false } ] }
```

## 3. Report

The script returns `verdict` (PASS, ISSUES, BLOCKED, INCOMPLETE), per-slice winners and rankings, a lane table, issues with evidence, and gaps. A gap never counts as a pass. Do not paste raw lane output.

**Reply:** the verdict, the compact lane table, one line per evidenced issue, gaps and dropouts, and the race rule when one applied.
