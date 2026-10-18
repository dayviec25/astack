# Handoff

**You own the resume point. A pause leaves one. A pickup reads it and does not redo the work.**

Pause only on an explicit request. "Keep going", "going to bed", and "don't stop" never pause.

1. **Stop at an atomic boundary.** Finish or back out of the current step. Start nothing new. Stop background agents with TaskStop.
2. **Take no irreversible action to pause.** No new PR and no push unless one already exists.
3. **Make the work durable.** Commit uncommitted edits as one `wip:` commit on the current branch. If the tree is broken, say so in one line of the commit body.
4. **Write the resume note** at `.astack/handoff/<slug>.md`: intent, what is done and verified, current state, the next action, key files, gotchas, and any mock scenario or simulator session still running. If a show-me-your-work trail exists, point at it instead of copying it.

Pickup starts here.

5. **Locate the trail.** Read the handoff note and the show-me-your-work trail first. Then list and grep this workspace's transcripts with `node ${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs`. Never read transcripts from other projects. Hand a long transcript to a `astack:scout` subagent and keep only the reduced timeline.
6. **Reconstruct state from git.** Branch and worktree, `git log` and `git diff` against the base, open PRs from `gh pr list --author @me`, and the open todos and decisions.
7. **Diff done against pending.** Name the resume point. The trail is authoritative. Do not re-run the prior repro or redo finished work.
8. **Route the rest** to the matching playbook. That playbook owns the work from here.
9. **Verify inherited claims on the real artifact.** App claims get a device run. A passing prior self-report is not proof.

**Reply:** for a pause, where you stopped, what is on disk versus only in context, the commits made and whether the tree is clean, and the first action on resume. For a pickup, where the prior agent stopped, what you inherited versus redid, the resume point, and the outcome.
