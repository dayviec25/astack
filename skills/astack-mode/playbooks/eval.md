# Eval

**You own the experiment design. Plan, blind, run, synthesize.** The `astack:eval` workflow (`workflows/eval.js`) runs the mechanics. This playbook holds the rules. Scale the design to the change. Skip it for a mechanical fix, and use only the controls that could change the decision.

Blinding rules:
- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate` or `arena` in any prompt a candidate sees.
- The prompt reads like an organic request. It states the goal, not the meta.
- Never ask a candidate which skills, principles or files it used. Grade from what it did.
- The judge sees the two outputs as A and B only. The workflow alternates which arm is A, so with `runs` at 2 or more every case is judged in both orders.

1. **Frame and fix the rule.** Name the variant, the cases, the checks and `minDelta` before any run. `minDelta` is the gap on the judge's 0 to 10 scale that the with arm must reach. It defaults to 1. Changing it after a run voids the run.
2. **Write the cases** as `{prompt, expect, must?, mustNot?, control?}`.
   - Each prompt is one organic request. `expect` is the behavior that counts as success, and only the judge sees it.
   - `must` and `mustNot` are regex lists, matched without case against each output before any judge runs. When they pass on one arm only, they decide the run 10 to 0 and no judge is spent.
   - Add one `control: true` case the skill should leave alone. It catches a skill that fires where it should not or bloats unrelated work.
   - When the behavior is an edit, have the prompt ask for `git diff` at the end of the reply. The checks and the judge then read the change, not a claim about it.
   - Add a `rubric` of 3 to 6 points when `expect` alone is too coarse to grade.
3. **Pilot.** Run one case with `runs: 1`. If both arms already meet the expectation, or neither can, fix the case before you scale.
4. **Run** the `astack:eval` workflow with `{skill, cases, runs?, minDelta?, rubric?, judgeModel?, root?}`. Each case runs with the skill and without it, each in its own worktree, `runs` times (default 2). The with arm reads the skill file before the request, which is the accepted stand-in for an installed skill. Pass `skill` or `root` as an absolute path so both worktrees read the variant you are testing. Set `judgeModel` to a tier other than the session's. A skill that spawns agents cannot run here, because a Workflow agent cannot spawn agents. `skills/no-prose/SKILL.md` step 3 covers that case.
5. **Read the result.** `passed` is the rule from step 1: the mean delta on the non-control cases reaches `minDelta` and is not smaller than the run-to-run spread, the skill wins more cases than it loses, no control case drops by `minDelta`, and every assigned run has a verdict. `reasons` names each part that failed. A run with no verdict stays in the totals as `noVerdict`. `chars` is the mean output length per arm. A with arm that wins only where it is longer may be winning on length.
6. **Read every output yourself.** Where you disagree with the judge, find out whether the expectation or a model is at fault. When the outputs are prose a person reads, show the user blinded pairs.

**Reply:** the variant, the cases and `minDelta`, the per-case winner, delta and spread, `passed` with its reasons, your synthesis, and whether to promote, trim or reject the variant.
