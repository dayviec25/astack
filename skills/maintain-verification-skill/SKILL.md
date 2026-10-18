---
name: maintain-verification-skill
description: Upkeep pass for a project's verify-<app> skill and feature map. Workflow fan-out of source readers per feature, one live pass per surface, at most one PR of proven fixes. Use for /astack:maintain-verification-skill or "audit the verify skill".
disable-model-invocation: true
---

# Maintain a verification skill

A feature map rots when the app changes. This pass keeps a `verify-<app>` skill honest. The unit of rigor is the feature: every feature file gets source coverage and a live drive.

## Outcome

Say which one.

- **clean.** Every feature got source and live coverage. Nothing to ship. No branch, no PR.
- **changed.** One PR of proven corrections to the skill, its map, or its helpers.
- **blocked.** Coverage could not finish or a fix could not ship safely. Name the blocker.

## Edit scope

Only the verify skill's own directory and the mock scenarios it names. Never product code. A described behavior the app no longer has is either doc drift (fix the map) or a product regression (report it, keep it out of the PR).

## Pass

0. **Locate.** Find `.claude/skills/verify-*/`. Several: ask which. None: stop and point at `/astack:create-verification-skill`.
1. **Index hygiene.** Compare `features/README.md` with its sibling files. Fix missing, extra, duplicate, and dead entries.
2. **Source wave.** Run the Workflow tool with one read-only `astack:scout` agent per feature file, in parallel. Each explains how the feature works from source, cites likely drift, and returns one live recipe. Scouts never drive and never edit.

   ```js
   export const meta = { name: 'verify-map-sources', description: 'Read source for each verify feature file' }
   const SCHEMA = { type: 'object', required: ['feature', 'summary', 'entryPoints', 'drift', 'recipe'], properties: {
     feature: { type: 'string' }, summary: { type: 'string' },
     entryPoints: { type: 'array', items: { type: 'string' } },
     drift: { type: 'array', items: { type: 'string' } }, recipe: { type: 'string' } } }
   return pipeline(args.files, f => agent(`Read ${f}. From source, explain how this feature works for a user, list every entry point with a source path, list drift between the file and the code with citations (empty if none), and give one live recipe. Do not drive the app or edit files.`, { agentType: 'astack:scout', schema: SCHEMA, label: f }))
   ```

3. **Reconcile.** Every feature file has a result. Merge recipes into as few app states and mock scenarios as practical. Spot-check cited drift. Sweep recent churn for user-facing surfaces the map lacks, and require a source path before calling one missing.
4. **Live pass.** Required even when source looks clean. You own all driving. Follow the skill's Launch section, including the mock scenario. On mobile, `verify-ios` and `verify-android` may run in parallel, one writer each. Hold three invariants:
   - Doctor before the first drive, on each fresh session, and after every failed drive. When doctor can't see the failure, such as a wedged screen in a healthy process, relaunch.
   - Evidence captured so far survives every cleanup. Check its path. Don't assume.
   - Nothing a drive started outlives its use, whether the drive passed, failed, or hung.

   A doctor failure caused by drift is drift. Fix it within edit scope and retry once before calling the pass blocked. A feature is unreachable only with the concrete missing precondition and the route tried. If the map omits that precondition, that is drift too.
5. **Triage.** Wrong or missing user-POV text is doc drift: fix it. Working behavior the harness can't drive is a harness gap: fix it, and keep helpers executable with their invocation in the skill body. Broken app behavior is a product gap: report it to the user, outside the PR. Re-drive every harness fix live, then run the final teardown.
6. **Ship or stop.** For changed, re-read every changed file, then open one PR per `skills/astack-mode/playbooks/opening-a-pr.md`. For clean or blocked, report the outcome and coverage. No PR.

Keep run notes (features covered, unreachable preconditions, confirmed drift, outcome) in `.astack/runs/<run-id>/`, never committed.
