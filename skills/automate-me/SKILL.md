---
name: automate-me
description: "Use for 'automate me', 'create or update my -mode skill', 'capture my working style as a skill', or wanting agents to work the way the user does. Mines recent transcripts, asks a few questions, and drafts or revises a personal <handle>-mode skill."
disable-model-invocation: true
---

# Automate me

Turn the user's working conventions into one `<handle>-mode` skill agents follow. This sequences mining, `skills/astack-mode/playbooks/authoring-a-skill.md` and `skills/unslop/SKILL.md`. It does not replace them.

1. **Existing skill.** Look for `.claude/skills/**/*-mode/SKILL.md` and `~/.claude/skills/*-mode/SKILL.md` for the user's handle. If one exists and the user did not already say "update", ask with AskUserQuestion: update (default) or start fresh (ask why). Update mode mines only since `git log -1 --format=%cI <path>`, asks what changed, and edits in place, keeping sections the user has not contradicted.
2. **Mine.** Default window 2 to 4 weeks in this workspace. List with `node ${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs list --since 28d --limit 200` and split into 3 slices. One gatherer per slice, per `skills/astack-mode/references/fan-out.md`. Each reads its files with `transcripts.mjs text` and returns patterns with transcript ids for:
   - response style: length, tone, format, "simpler please" corrections
   - delegation: subagents, models, parallelism
   - verification: what done means, devices, reviewers
   - code and prose discipline: style, principles cited, tools
   - process: worktrees, commits, PRs, merge habits
   - meta: fixing skills mid-task, proposing new ones
   A pattern seen in 2 or more slices is strong. A lone signal is usually dropped.
3. **Ask.** AskUserQuestion with one or two multi-select questions of 4 to 6 options, broad first, then specifics on what they picked. Then one free-form question for what the options missed. Never 20 questions.
4. **Cluster** into only the sections that have a non-default rule: Response style, Autonomy, Understand first, Subagents, Prose and code, Verify, Process, Skills. Read `skills/astack-mode/SKILL.md` for granularity. Do not copy its rules.
5. **Draft** at `.claude/skills/<handle>-mode/SKILL.md`, or `~/.claude/skills/<handle>-mode/` if the user wants it personal. Frontmatter: `name` matching the folder, a `description` that triggers on their name, `/<handle>-mode` and "work in their style", and `disable-model-invocation: true` unless they want it on every turn.
6. **Iterate** through unslop. Show the draft, take feedback, cut hard. A mode skill is not a manual.
7. **Land** in a worktree with a PR per `skills/astack-mode/playbooks/opening-a-pr.md`. Never push to main.

Guardrails:

- One conversation is not a pattern. Require repeats.
- Reference other skills by path. Do not inline them.
- "Communicate clearly" is not a section. "Short paragraphs, tables when comparing options" is.
- Write "the user", not their name, in imperatives.
- Do not force symmetry. Skip a section with nothing specific.

Judge the result by asking the user whether it reads like them. Benchmarks do not fit a subjective skill. Tune the description only if it misfires in practice.

Not for a task-specific skill or one narrow workflow. Those go straight to the authoring playbook.

**Reply:** the skill path, a one-line summary per section, the evidence count behind each rule, and the PR link.
