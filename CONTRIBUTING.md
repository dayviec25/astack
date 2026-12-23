# Contributing to astack

Every file in the pack follows these rules. Run `node scripts/check.mjs` and `claude plugin validate --strict .` before you send a change.

- Prose follows `skills/unslop/SKILL.md`. Short declarative sentences. No em dashes. No filler, no hedging, no marketing.
- Code has no comments unless the logic is non-obvious. The keep list lives in `agents/comment-sicko.md`.
- No tests. Never add test files, test cases, XCTest, JUnit or Maestro suites, or "add coverage" steps. Verification is driving the real app on a device or running a command against the mock. Seed data and mock scenarios are dev-environment data, not tests.
- DRY. Every rule lives in exactly one file. Other files link to it by path. If two files would say the same thing, one of them points at the other.
- Simple. Fewer files, fewer steps. A skill earns its place only if it changes agent behavior.
- Write skills and agents in Claude Code vocabulary: Agent tool, `subagent_type`, Skill tool, Workflow tool, AskUserQuestion, TodoWrite, `.claude/skills`, `${CLAUDE_PLUGIN_ROOT}`. `scripts/check.mjs` rejects the Cursor terms pstack used. [AGENTS.md](AGENTS.md) maps the Claude Code terms for Codex, so add a row there when you use a new tool or parameter.
- Cross-skill references use the plugin-relative path, such as `skills/principles/SKILL.md`, or the slash name `/astack:<name>`. Agents are `astack:<name>` in `subagent_type` and `agentType`, and workflows are `astack:<name>` in the Workflow tool.
- Mobile work is iOS first. The rule lives in the Non-negotiables of `skills/astack-mode/SKILL.md`.
- A frontmatter `description` is trigger words, at most 300 characters.
- Keep `.claude-plugin/plugin.json`, `plugin.json`, `.claude-plugin/marketplace.json` and `.agents/plugins/marketplace.json` in sync. `scripts/check.mjs` checks name, version and description.
- `agents/*.md` are the only agent source. `scripts/codex-agents.mjs` generates the Codex agents from them.
- When you port a change from pstack, update [UPSTREAM.md](UPSTREAM.md) in the same change.
