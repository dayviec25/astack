# astack for Codex

astack is written in Claude Code terms. This file lists what changes in Codex. Everything else follows the skills as written.

## Where things live

| Thing | Path | In Codex |
|---|---|---|
| Plugin manifest | `plugin.json`, `.agents/plugins/marketplace.json` | Install with `codex plugin marketplace add dayviec25/astack` (or a local clone's path) and `codex plugin add astack@astack`. |
| Skills | `skills/<name>/SKILL.md` | Listed as `astack:<name>`. Invoke with `$astack:<name>`. |
| Agents | `agents/<name>.md` | Run `node scripts/codex-agents.mjs` to write `astack-<name>.toml` into `$CODEX_HOME/agents/` (default `~/.codex/agents/`). Rerun after every upgrade. The `.md` files stay the only source. |
| Workflows | `workflows/*.js` | No Workflow tool. Read the script for its lanes, schemas and reducer. Run each lane as a spawned agent, or one after another, and reduce by the same rules. |
| Scripts | `scripts/*` | Run them with `node` or `bash` from the plugin root. |
| Hook | `hooks/hooks.json` | Codex CLI does not load plugin hooks, and `plugin.json` sets `hooks` to `[]` for clients that do. `skills/no-tests/SKILL.md` and `skills/no-comments/SKILL.md` carry the same rules. |

## Start every task

Run `$astack:astack-mode`, or read `skills/astack-mode/SKILL.md` in full, then `skills/principles/SKILL.md`. When a skill says to follow `skills/<x>/SKILL.md` or `/astack:<x>`, read that file and follow it.

## Name mapping

| Claude Code | Codex |
|---|---|
| `${CLAUDE_PLUGIN_ROOT}` | The plugin root, two levels above the `SKILL.md` you loaded |
| `/astack:<name>` | `$astack:<name>` |
| Agent tool with `subagent_type: "astack:<name>"` | `spawn_agent` with `agent_type: "astack-<name>"` (`astack-agent` keeps its name) |
| Agent `tools:` allowlist | Not enforced. The generated `astack-scout` and `astack-device-verifier` tell the agent never to edit product code, fixtures or skills. |
| Agent `skills:` preload | The generated agent reads those skills first. |
| Agent `model:` | `sonnet` becomes `model_reasoning_effort = "medium"`, `haiku` becomes `"low"`, `inherit` keeps the session's settings. An Agent tool `model: opus` override means high effort. |
| Workflow tool | Spawned agents per lane, or lanes in sequence |
| Agent tool `isolation: "worktree"` | Create a git worktree yourself and give the spawned agent its path |
| Agent tool `run_in_background: true` | `spawn_agent` is already asynchronous |
| `SendMessage` to a running agent | `send_input` to that agent |
| `/loop`, Monitor, CronCreate | No equivalent. Poll by hand at each drain point. |
| Skill tool | Read the skill's `SKILL.md` |
| AskUserQuestion | Ask in plain text |
| TodoWrite | `update_plan` |
| `.claude/skills/verify-<app>/` | `.agents/skills/verify-<app>/` |
| `codex exec` second-family seat in `skills/astack-mode/references/fan-out.md` | `claude -p` when Claude Code is installed |

## What does not carry over

- Workflow scripts do not run. Their structure is a recipe for you to follow.
- Tool allowlists are advisory. A read-only agent can still edit, so check its diff.
- The guard hook does not run, so nothing flags a new test file or comment as you write it.
- `disable-model-invocation` is ignored. Every skill can load on a match.
