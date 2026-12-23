---
name: astack-help
description: Help for astack. Which skill or playbook fits a task, close calls between skills, fixing a run that went wrong, and prompts for mobile work. Use for /astack:astack-help, "which astack skill", "how do I use astack", or a stuck astack run.
disable-model-invocation: true
---

# astack help

Answer the question, hand the user one prompt they can send, and name the file the answer came from. Don't start the work. An astack run spends real tokens, so let them send the prompt.

A message that asks for work, such as "use astack to fix this bug", is not a help question. Read `skills/astack-mode/SKILL.md` and do the work under it.

Each file named here owns its details. Read it before you quote it, and trust it when it disagrees with this page.

## Find out what they need

Infer the need from the message. If it is still unclear, ask one AskUserQuestion with these options and answer only the one they pick:

- Get set up
- Start a task
- Pick a skill or playbook
- Fix a run that went wrong
- Prompt for mobile work

Check the state that changes the answer, and mention it only when it does:

- No `.claude/skills/verify-*` in the project means agents have no scripted way to drive the app. Point to `/astack:create-verification-skill` when the question is about proving a change.
- No `mock/` at the repo root means apps hit a real backend. Point to `skills/astack-mock/SKILL.md` when the question involves data, empty states or errors.
- `agent-device --version` older than the floor in `skills/control-mobile/SKILL.md` blocks every device step. Upgrading is the user's call.

## Get set up

Install and first-run steps are in `README.md`. Then:

1. Start a real task with `/astack:astack-mode`, a goal, and a check that can pass or fail.
2. For an app, run `/astack:create-verification-skill` once, in its own PR. It writes `.claude/skills/verify-<app>/`, which every later run reuses.
3. For an app with an API, set up `mock/` per `skills/astack-mock/SKILL.md` so every platform runs against the same scenarios.

Codex users read `AGENTS.md` at the plugin root.

## Pick a skill or playbook

The default answer is `/astack:astack-mode`. It matches the task to a playbook and runs the other skills when a step needs them. Name a skill directly only when the user wants more or less of something than the playbook gives.

- To route by skill, read the `description` in each `skills/*/SKILL.md` frontmatter. `README.md` lists them.
- To route by playbook, use the Playbooks table in `skills/astack-mode/SKILL.md`. Playbooks have no slash command. Describing the task picks one, and these phrases name one directly: "babysit this pr" or "get it green" (Land, `drive`), "is pr 123 green" (Land, `check`), "land the stack" (Land, `ship`), "take over this branch" or "pause safely" (Handoff), "run until done" or "autopilot this queue" (Program), "verify this pr on both platforms" (Verify on device), "dogfood the app" (Dogfood).
- Principles are not skills. The user steers by name: "apply prove-it-on-device". The index is `skills/principles/SKILL.md`.

Close calls:

- `/astack:how` explains what the code does. `/astack:why` explains the reasons. `/astack:teach` runs one or both and explains the result plainly.
- `/astack:arena` gives every candidate the same brief and grafts the best parts into one. `/astack:swarm` splits work into lanes or a race and returns one verdict.
- `/astack:interrogate` tries to break the diff and keeps only findings a run proves. `/astack:blast-radius` looks for breakage outside the diff, including FFI, schema, mock contract and deep links.
- `/astack:architect` settles types and module boundaries, then implements. Say "with checkpoint" to review the sketch first.
- `/astack:figure-it-out` designs one rigorous run as a Workflow script. The Program playbook drives work that spans many PRs or sessions.
- `/astack:recall` rebuilds context across recent sessions. Resuming one specific branch is the Handoff playbook. `/astack:ketchup` covers this chat only, since your last message, and lists the calls waiting on you.
- Mobile feature vs Cross-platform parity: new behavior starts as Mobile feature, built and verified on iOS. Porting it to Android afterwards, or fixing drift, is Cross-platform parity.
- Verify on device vs Dogfood: Verify on device proves named features and returns a verdict. Dogfood explores without a feature list and returns findings.
- `/astack:create-verification-skill` writes the verify skill once. `/astack:maintain-verification-skill` brings it back in line after the app changes.
- `skills/rust-core/SKILL.md` adds a shared Rust crate across platforms. `skills/rust/SKILL.md` is the code rules for any `.rs` file, including the mock.
- `/astack:correct` turns a repeated mistake into a lint or type. `/astack:reflect` turns one session's lessons into skill edits. `/astack:no-prose` goes the other way and deletes agent instructions that a check can replace or that an ablation shows change nothing.

## Fix a run that went wrong

| Symptom | Fix |
|---|---|
| A slash command is missing | Plugin skills are namespaced: `/astack:<name>`. Run `/plugin` to confirm astack is enabled, then `/reload-plugins`. |
| A skill did not load on its own | Most astack skills load only when typed or when astack-mode reads them. The model loads `unslop`, `no-tests`, `control-mobile`, `astack-mock`, `rust-core`, the language skills and `benchmark` itself. |
| The Agent tool rejects `ios-engineer` or another astack agent | Plugin agents are namespaced. Use `subagent_type: "astack:<name>"`. `/agents` lists the exact names. |
| The mode stopped applying after a few turns | Say "new task" with `/astack:astack-mode` again. |
| A question got treated as the next step of the last task | Say "new task", or say the turn doesn't need the mode. |
| The reply claims success from a green build | Ask for the device evidence path, the `wait`/`get` output, or the mock read. The rule is the Verification section of `skills/astack-mode/SKILL.md`. |
| The verifier says unreachable | Read the missing precondition it names. Usually a missing ID, a missing scenario, or a build that is not the Mock config. Add the gap in the app, not a workaround. |
| The Android app cannot reach the mock | `adb reverse` resets when the emulator reboots. See `skills/astack-mock/SKILL.md`. |
| The app shows production data | The installed build is not the Mock config, or the launch arguments did not reach it. Rebuild the Mock config and relaunch with `--relaunch`. |
| Two device lanes corrupt each other's data | Each lane picks its scenario by launch argument or deep link. Never flip the global scenario mid-run. See `skills/control-mobile/SKILL.md`. |
| `cargo build` fails on an old rustc | Build from inside the crate folder so its `rust-toolchain.toml` applies. |
| The Android release build crashes on the first Rust call | The R8 keep rules are missing. See `skills/rust-core/SKILL.md`. |
| An agent added a test or a comment | The guard hook flags it in the session. Point the agent at `skills/no-tests/SKILL.md` or run `/astack:no-comments`. |
| Parallel agents overwrote each other | Give each writer its own worktree. One writer per worktree. |
| Runs cost more than expected | Fan-outs and review panels spend the tokens. Use astack-mode for work that needs rigor and plain prompts for the rest. |

## Reply

Lead with the answer. Give at most one example prompt in a code block, adapted from `skills/astack-help/references/recipes.md` when one fits, then name that file. Keep it short unless the user asked for the whole map.
