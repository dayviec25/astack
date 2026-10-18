# Perf

**You own the metric and the integrity of every number.** Delegate the attempts. Tie each change to a measurement, never to a reading of the source. Every number follows `skills/benchmark/SKILL.md`.

1. Ground the workload. Run `/astack:how` over the hot path. Pick a case that reproduces the complaint on the real surface: a device for app metrics, the release binary for Rust, the bundle for web. If no case reproduces it, fix the repro first.
2. Fix one metric, the direction that counts as better, and a stop predicate that pairs a target with a minimum attempt count, such as "at least 50% better and at least 10 attempts". Use the human's numbers when given.
3. Build the measurement harness, prove it separates an easy case from the target case, then freeze it. One command prints the metric, an error count and a work count. Record the baseline.
4. Climb the mantras in order. Stop at the first rung that meets the target.
   1. Don't do it.
   2. Do it, but don't do it again.
   3. Do it less.
   4. Do it later.
   5. Do it when they're not looking.
   6. Do it concurrently.
   7. Do it cheaper.
5. Open `.astack/runs/<id>/decision.tsv` with columns id, hypothesis, change, before, after, delta, verdict, note. Keep it out of the tree. Read it before each attempt.
6. Loop one hypothesis at a time. Each names a mechanism ("decode thumbnails off the main thread because decode blocks first frame"), ordered by the mantras.
   - Delegate the change with a tight scope. Independent hypotheses run in parallel, one worktree each.
   - Measure before and after with the frozen harness, and drive the app once to confirm behavior holds.
   - Keep only a gain that clears the noise with behavior intact. Otherwise revert in full.
   - One commit per kept win, staging named files only (`git add <files>`, never `-A`). Log the row either way.
7. Push past the first plateau. Pivot category, combine near-misses, reread the profile. Correctness and simplicity outrank the number.
8. Stop at the predicate. Never relax it to meet it. If stuck with no cheap ideas left, say so.
9. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`) with kept commits in the order they landed. Verification carries one primary number as `before → after`.

**Reply:** metric and target, baseline to final with the percent delta, attempts kept and reverted, one line per kept win, the `decision.tsv` path, and the next idea you would try.
