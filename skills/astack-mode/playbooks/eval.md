# Eval

**You own the experiment design. Plan, blind, run, synthesize.** The `astack:eval` workflow (`workflows/eval.js`) runs the mechanics. This playbook holds the rules.

Blinding rules:
- No `eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate` or `arena` in any prompt a candidate sees.
- The prompt reads like an organic request. It states the goal, not the meta.
- Never ask a candidate which skills, principles or files it used. Grade from what it did.
- The judge sees the two outputs as A and B only. The workflow alternates which arm is A.

1. Frame the variant under test and what success looks like.
2. Write the cases as `{prompt, expect}`. Each prompt is one organic request. `expect` is the behavior that counts as success, and only the judge sees it. Add a `rubric` of 3 to 6 points when `expect` alone is too coarse to grade.
3. Run the `astack:eval` workflow with `{skill, cases, runs, rubric?, judgeModel?, root?}`. Each case runs once with the skill and once without, each in its own worktree. The with arm reads the skill file before the request, which is the accepted stand-in for an installed skill. Pass `skill` or `root` as an absolute path so both worktrees read the variant you are testing. Set `judgeModel` to a tier other than the session's.
4. Read every output yourself. Where you disagree with the judge, find out whether the expectation or a model is at fault.

**Reply:** the variant, the cases, the per-case winner and score delta, your synthesis, and whether to promote the variant.
