---
name: reflect
description: "Use when the user says 'reflect' or /reflect after a session. Three reviewers read the transcript through different lenses, a synthesizer filters their learnings, and each accepted one becomes a concrete edit to a skill the session used, applied only after approval."
disable-model-invocation: true
---

# Reflect

Mine this session for durable learnings and route each to a skill edit. Skip when the session was trivial or already handled by a skill that was followed correctly. One-offs are not learnings.

1. **Locate the transcript.** `node ${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs current --match '<a phrase from the opening prompt>'`. If nothing resolves, write a tight digest of the session and pass that instead.
2. **Three reviewers in one message**, per `skills/astack-mode/references/fan-out.md`. Each gets `references/reviewer.md` with the shared preamble, one lens, the transcript path or digest, and `<TRANSCRIPTS_SCRIPT>` replaced by the absolute path of `${CLAUDE_PLUGIN_ROOT}/scripts/transcripts.mjs`.
   - Judgment lens: judgment role.
   - Tooling lens: gatherer role.
   - Divergent lens: judgment role.
3. **Synthesize.** One judgment-role agent gets `references/synthesizer.md` with all three outputs pasted in. It returns Accepted, Rejected and Backlog.
4. **Structure check.** Move any Accepted item that a lint rule, script, hook or type could enforce to Backlog, per `skills/principles/principles/build-the-lever.md`.
5. **Approve.** Show the full Accepted, Rejected and Backlog output, with the file each Accepted row would edit, and wait. The user picks which rows to apply and may reroute them. Skill edits change every future agent. Never auto-apply.
6. **Apply** each approved row by its routing:
   - A file under `plugins/cache/`: never edit it there, because the next plugin upgrade replaces it. When `${CLAUDE_PLUGIN_ROOT}` is in that cache, edit the astack checkout the user names. With no checkout, write the proposed edit to `.astack/reflect/<skill>.md` and offer to file it against the astack repository.
   - A one-line fix, a tightened sentence, a stale fact: edit it directly.
   - A substantive edit, a description tune, or a new skill: follow `skills/astack-mode/playbooks/authoring-a-skill.md`.
   - Backlog: offer to file each item where the user tracks work. Do not file without asking.
   Then run `node ${CLAUDE_PLUGIN_ROOT}/scripts/check.mjs` if the edits touched astack itself.

**Reply:** a short list, no preamble. Edits applied: path and one line each. New skills: path and one line. Backlog: one line each and where it went. Dropped: one line per rejected finding with its reason.
