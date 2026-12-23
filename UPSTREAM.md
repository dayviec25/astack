# Upstream

astack is a fork of [pstack](https://github.com/cursor/plugins/tree/main/pstack). This file records how far the two have been compared, so the next comparison is one `git log`.

| | pstack version | Commit in `cursor/plugins` | Date |
|---|---|---|---|
| Forked from | 0.15.15 | `df58112` | 2026-10-05 |
| Reviewed through | 0.15.51 | `aa9d1df` | 2026-12-03 |

The fork point is inferred from the pstack version astack was written against. Nothing in the first astack commit records it.

To list what changed upstream since the last review, run this in a clone of `cursor/plugins`:

```
git log --oneline aa9d1df..origin/main -- pstack
```

After a review, update the second row and add a section below in the same change.

## 0.15.15 to 0.15.51, reviewed 2026-12-23

Ported in astack 0.2.0:

- `scripts/watch-pr.mjs` reads every page of review threads (#484), ignores fork heads when it orders a stack (#801), and never sleeps past `--timeout` (#802).
- `skills/interrogate/SKILL.md` keeps only findings a run proves (#986).
- `skills/astack-mode/worker.md` holds the rules every worker follows (#1249).
- The first message restates the goal (#986). `skills/in-your-own-words/SKILL.md` (#602) and `skills/ketchup/SKILL.md` (#539) are new.
- `workflows/eval.js` and the Eval playbook gain a rule fixed before the run, control cases, regex checks before the judge and repeat runs. `skills/no-prose/SKILL.md` is new (#1422).
- `skills/benchmark/SKILL.md` asks for the decision and the noise floor before the run (#986).
- `skills/reflect/SKILL.md` never edits the plugin cache (#800).

Ported in astack 0.2.1, after the same ablation:

- The one-file `why` and `how` (#1236). Over three runs each, the short `why` scored a median 8.4 against 7.0, and the short `how` 7.8 against 8.0 at about a quarter of the cost.

Left out:

- `statechart` and the two formal-verification skills (#741 onward). They need Java with TLC, and Lean 4.
- The one-file `reflect` (#1249). In an ablation on 2026-12-23 astack's three-reviewer version scored a median 7.5 against 5.0 over three runs each, so it stays.
- The shorter principles (#1249). Not yet ablated.
- `sharpen` (#615), `reframe` (#1324) and `ketchup-video` (#797).
- Model routing by reasoning effort and the `setup-pstack` changes. astack agents set their model in frontmatter.
- The agentic Orchestrate playbook (#1043). astack's Program playbook never had the scripts it deleted.
- The `worktree-audit` fixes (#574, #805). astack's script already reads `origin/HEAD` and both `stat` forms.
