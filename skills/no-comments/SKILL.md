---
name: no-comments
description: Comment purge. Spawns comment-sicko on a diff, fixes accepted MUST KILL flags at the root, and turns constraint comments into types or lints. Use for /no-comments or a comment cleanup pass.
disable-model-invocation: true
---

# No comments

Spawn `astack:comment-sicko`. Act on accepted findings.

Comments need their own pass, and not from the agent that wrote them. Defer to comment-sicko's fresh read.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. Spawn the Agent tool with `subagent_type: "astack:comment-sicko"`. Pass the scope. Do not restate its rules. They live in `agents/comment-sicko.md`.
2. Inspect its report and diff. Reject these:
   - application-code edits
   - scope escapes
   - deletions an exception protects
   - misstated `MUST KILL` reasons
   - flags that treat kept intentional code as guilty

   Do not restore a comment that comment-sicko deleted because it explained surprising code of ours. Its `MUST KILL` flag stays open. Restore a deleted comment only with proof that it describes something we cannot change. Audit missed suppressions in scope. A suppression that protects correctness or safety gets a `MUST KILL` flag. Before you accept a deletion or keep of a thin `IMPORTANT` or `do not remove` comment, run `/astack:how` or `/astack:why` on its symbol. If a deletion is still ambiguous, leave the comment deleted. If a keep is refuted or still ambiguous, delete the comment. If you reject a report, revert its edits and spawn comment-sicko again with the failure named. If you reject the second report too, report it as open and fail `/no-comments`.
3. Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, run `/astack:architect` once for the accepted set and surrounding code. Stop at the sketch. Step 4 implements.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. `skills/principles/principles/fix-root-causes.md` guides intent. It does not widen the scope. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. For the rest, offer the cheapest in-scope encoding: a type, a runtime check at the boundary, or a lint rule. Never a test (`skills/no-tests/SKILL.md`). Wait for approval with AskUserQuestion. Unattended runs need the caller's pre-approval. If approved, encode then delete. Otherwise delete, report the constraint open, and sketch the out-of-scope work.
6. Report the deletion count, restored comments, reruns, architect sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.
