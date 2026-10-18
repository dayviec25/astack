---
name: arena
description: "Use for /arena, 'arena this', 'throw it in the arena', a bakeoff, or when one attempt at a non-trivial artifact would lock in the wrong shape. N candidates attempt the same task, a judge panel picks a base, the best parts of the others are grafted in."
disable-model-invocation: true
---

# Arena

N independent attempts at one task. A panel scores them, the strongest becomes the base, the best ideas from the rest are grafted in, and a non-author verifies the result. `workflows/arena.js` runs the mechanics. You frame it and own the pick.

## 1. Frame

Every candidate gets the same prompt, so the prompt is the contract.

- **Assignment and artifact.** What each candidate produces, stated so a stranger could do it.
- **Rubric.** 3 to 6 gradeable criteria for this task. Candidates never see it.
- **Seats.** `n` (default 3). Give each an `angles` entry when the space is wide (data-first, UI-first, Rust-core-first). Vary `models` (`opus`, `sonnet`) when judgment matters. Use one model N times when the work is generation-bound.
- **Isolation.** `outDir` under `.astack/arena/<slug>`. Set `isolate: true` when candidates edit the repo, so each gets its own worktree.
- **Predicate.** The done check the verifier runs.

## 2. Run

Run the `astack:arena` workflow per `skills/astack-mode/references/fan-out.md` (Deterministic fan-outs) with args:

```json
{ "task": "...", "artifact": "...", "rubric": ["..."], "outDir": ".astack/arena/<slug>",
  "n": 3, "angles": ["..."], "models": ["opus", "sonnet", "opus"],
  "grounding": "paths or notes", "runnerPrompt": "optional path", "isolate": false,
  "judgeModels": ["opus", "sonnet"], "predicate": "..." }
```

## 3. Read and decide

The script returns a `status`.

- `done`: read the base and every candidate end to end. Compare your scores to the panel's. Agreement confirms the base. Disagreement means bias or an ambiguous rubric, so read both rationales before you accept it. Check the grafts read as one design.
- `reframe`: the candidates diverged wildly, so the frame was under-specified. Tighten the task or rubric and re-run. Never average divergent designs.
- `insufficient`, `unjudged`, `graft-failed`: fix the cause and re-run the failed part.

Convergence across candidates is a strong signal. The script ships the consensus base with no grafts.

## 4. Verify

The script's verifier is not the author. If it returns NOT VERIFIED or INCONCLUSIVE, either the frame was wrong (reframe and re-run) or a candidate caught it and the graft missed it (graft by hand). Follow the verification rule in `skills/astack-mode/SKILL.md`.

**Reply:** the synthesized artifact path, then the synthesis note: base and why, grafts with their source, rejections, dropouts, the panel's ranking, and the verification verdict with evidence.
