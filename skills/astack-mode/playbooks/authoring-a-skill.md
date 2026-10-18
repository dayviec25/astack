# Authoring a skill

**You own the skill's voice.**

1. Draft with the `skill-creator` skill. Frontmatter is `name` equal to the folder, a `description` of trigger words under about 300 characters, and `disable-model-invocation: true` when only a human should invoke it.
2. Cut every line that does not change a decision. Tell the agent what to do and skip the reason unless the rule is confusing without one. Link other skills by path instead of restating them (**dry-the-decision**). Prose follows `skills/unslop/SKILL.md`.
3. Check that every referenced path exists. In the astack repo, run `node scripts/check.mjs` and fix every line it prints.
4. When the change is meant to move agent behavior, prove it with Eval (`skills/astack-mode/playbooks/eval.md`). Skip for wording fixes.
5. Run Opening a PR (`skills/astack-mode/playbooks/opening-a-pr.md`).

A workflow you keep repeating that no skill captures is a candidate for a new skill. Propose it.

**Reply:** what the skill does, the key decisions, the check output, the eval result if one ran.
