# astack

astack is a Claude Code plugin for mobile, Rust, web and backend work. It is a fork of [poteto's pstack](https://github.com/cursor/plugins/tree/main/pstack) (MIT). It keeps pstack's engine: one mode that routes each task to a playbook, a principle index, evidence over claims, and an author who never signs off on their own work. astack adds three things:

- **A mobile team.** iOS and Android engineer agents, and a device verifier that drives the app on a simulator and an emulator through the agent-device CLI.
- **An end-to-end mock backend.** One Rust binary serves the app's API from SQLite, with named scenarios every platform shares.
- **A performance-first stack.** An opt-in shared Rust core over UniFFI and WASM, perf rules per platform, and a benchmark checklist for every number.

Agents never write tests or narrating comments here. Proof is the real app doing the thing on a device or the real command run against the mock.

## Install

```
/plugin marketplace add dayviec25/astack
/plugin install astack@astack
```

For local development, run `claude --plugin-dir ./astack` and `/reload-plugins` after edits. Device work needs Xcode, the Android SDK and the agent-device CLI at the version `skills/control-mobile/SKILL.md` names.

### Codex

```
codex plugin marketplace add dayviec25/astack
codex plugin add astack@astack
node "${CODEX_HOME:-$HOME/.codex}"/plugins/cache/astack/astack/*/scripts/codex-agents.mjs
```

For a local checkout, pass its path to `codex plugin marketplace add` instead of `dayviec25/astack`. Skills appear as `astack:<name>`, so `/astack:astack-mode` becomes `$astack:astack-mode`. The last command writes the seven agents to `$CODEX_HOME/agents/` (default `~/.codex/agents/`) as `astack-<name>.toml`. Run it again after each upgrade. Workflow scripts and the guard hook do not run in Codex. [AGENTS.md](AGENTS.md) lists every difference.

## The three commands that matter

| Command | Use it |
|---|---|
| `/astack:astack-mode` | At the start of any task that needs rigor. It picks a playbook, copies its steps into the todo list, delegates to the right agents, and proves the result. |
| `/astack:create-verification-skill` | Once per app. It writes `.claude/skills/verify-<app>/` so every later run can launch, drive and prove the app the same way. |
| `/astack:astack-help` | When you are unsure which skill fits, or a run went wrong. It answers with one prompt you can send. |

```
/astack:astack-mode notes don't refresh after adding one on android. repro on the emulator against
the mock first, then fix and prove it on both platforms.
```

## The loop

```
1. Name the data shape. Shared logic that earns it becomes Rust types in core/ (skills/rust-core).
2. Write mock/openapi.yaml and a scenario per state: default, empty, error (skills/astack-mock).
3. Start astack-mock on 127.0.0.1:8787. The emulator reaches it after adb reverse tcp:8787 tcp:8787.
4. ios-engineer builds the Mock config with stable IDs on every control.
5. device-verifier drives the iOS app through agent-device under each scenario (workflows/verify-devices.js).
6. Once iOS passes, android-engineer ports it with iOS as the reference, and device-verifier drives Android.
7. Verdict per platform: pass, fail or unreachable, with evidence in .astack/runs/<id>/.
```

[examples/notes](examples/notes/README.md) runs this loop end to end: a Rust core shared by a SwiftUI app and a Compose app, both reading from astack-mock.

## Watch the crew

`astack-crew` is an optional Claude Code mod in the same marketplace. It opens a pane where the lead agent and every subagent show up as their own Claude crab, with a line of small text saying what each one is doing. Finished agents fade out.

```
/plugin install astack-crew@astack
/crew
```

## Agents

| Agent | Model | Role |
|---|---|---|
| `astack-agent` | inherit | Default worker. Backend, web, shared TypeScript, mock scenarios. |
| `ios-engineer` | inherit | Swift and SwiftUI. Adds `accessibilityIdentifier`, wires the Mock build config, proves on a simulator. |
| `android-engineer` | inherit | Kotlin and Compose. Adds `testTag` with `testTagsAsResourceId`, wires the mock build type, proves on an emulator. |
| `rust-engineer` | inherit | Rust core, UniFFI, WASM. Owns the FFI boundary and the shared data shape. |
| `device-verifier` | sonnet | Independent verifier. Cannot edit. Returns pass, fail or unreachable per platform with evidence paths. |
| `scout` | haiku | Read-only gatherer for how, recall, reflect and blast-radius. |
| `comment-sicko` | inherit | Deletes comments that restate code. Spawned by `/astack:no-comments`. |

Deterministic fan-outs run as Workflow tool scripts in `workflows/`: `swarm.js`, `arena.js`, `verify-devices.js` and `eval.js`.

## Skills

Each description mirrors its `skills/*/SKILL.md` frontmatter, and `scripts/check.mjs` reports drift. "typed" skills load only when you type them or when astack-mode reads them. "auto" skills also load when the model sees a match. Playbooks live inside astack-mode and have no slash command.

### Router and core

| Skill | Loads | Description |
|---|---|---|
| [`/astack:astack-mode`](skills/astack-mode/SKILL.md) | typed | astack's working mode for mobile, Rust, web and backend work. Routes each task to a playbook, delegates to platform engineers, proves changes on a device against astack-mock. Use for /astack:astack-mode, astack, or requests to work in this style. |
| [`/astack:principles`](skills/principles/SKILL.md) | typed | astack engineering principles index. Read when naming a data shape, sizing a diff, deduplicating, setting a perf budget, adding Rust, designing, debugging, verifying on device, building a script, sharing state, or citing a principle by name. |
| [`/astack:astack-help`](skills/astack-help/SKILL.md) | typed | Help for astack. Which skill or playbook fits a task, close calls between skills, fixing a run that went wrong, and prompts for mobile work. Use for /astack:astack-help, "which astack skill", "how do I use astack", or a stuck astack run. |

### Quality

| Skill | Loads | Description |
|---|---|---|
| [`/astack:unslop`](skills/unslop/SKILL.md) | auto | Cut AI tells from any writing, including replies, docs, PR bodies, commit messages and skill files. Must always apply. |
| [`/astack:no-comments`](skills/no-comments/SKILL.md) | typed | Comment purge. Spawns comment-sicko on a diff, fixes accepted MUST KILL flags at the root, and turns constraint comments into types or lints. Use for /no-comments or a comment cleanup pass. |
| [`/astack:no-tests`](skills/no-tests/SKILL.md) | auto | Agents never write tests. Use when implementing, fixing, refactoring, or following any plan or skill that says add tests, specs, test fixtures, XCTest, JUnit, Maestro, Playwright, e2e, coverage, or "write a failing test first". |
| [`/astack:technical-writing`](skills/technical-writing/SKILL.md) | typed | Docs standard layered on unslop. Diátaxis structure, Google developer style, STE instruction rules, Global English syntax. Use for /technical-writing or when writing or reviewing docs, RFCs, READMEs, PR descriptions, or commit messages. |
| [`/astack:correct`](skills/correct/SKILL.md) | typed | Turn a mistake agents keep repeating in this repo into something that cannot happen. Architecture first, then types, then a lint whose error names the fix, docs last. Prove each check fails on a real past mistake. Use for /correct or after the user corrects you. |
| [`/astack:no-prose`](skills/no-prose/SKILL.md) | typed | Audit agent-facing prose, replace enforceable rules with types, lints, hooks and checks, and prune the rest by blinded ablation. Use for /no-prose, 'audit our agent instructions', or 'which of these skills earn their place'. |

### Thinking

| Skill | Loads | Description |
|---|---|---|
| [`/astack:how`](skills/how/SKILL.md) | typed | Use for 'how does X work', a walkthrough before changing code, or placement questions ('where should this live', 'which module owns this', 'is this the right layer'). Explains runtime flow and architecture. Use why for motivation. |
| [`/astack:why`](skills/why/SKILL.md) | typed | Use for 'why does X work this way', 'why did we pick Y', design rationale, regressions, postmortems, or where a threshold came from. Answers from the commits and PR discussions behind the code, cites the authors, marks inferences, and says what the record leaves open. Use how for runtime behavior. |
| [`/astack:teach`](skills/teach/SKILL.md) | typed | Use for 'teach me this', 'help me really understand X', 'explain this change or subsystem to me'. Runs how and why, then explains what it is, how it works and why it is built that way, at the person's pace, with diagrams that build up. |
| [`/astack:blast-radius`](skills/blast-radius/SKILL.md) | typed | Use for 'blast radius of X', 'what could this break', or a small diff you don't trust. Finds breakage beyond the diff, including FFI, WASM, schema, mock contract, deep link and lifecycle boundaries, and proves the one fact it is safe because of by running real code. |
| [`/astack:interrogate`](skills/interrogate/SKILL.md) | typed | Use for 'interrogate', 'adversarial review', 'multi-model review', 'challenge this', 'stress test this code', 'find blind spots', 'tear this apart'. Adversaries try to break a change or design, and only findings proven by a run survive. |
| [`/astack:architect`](skills/architect/SKILL.md) | typed | Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape. Sketches types, signatures and module boundaries first, picks between competing designs, then implements against the sketch. |
| [`/astack:arena`](skills/arena/SKILL.md) | typed | Use for /arena, 'arena this', 'throw it in the arena', a bakeoff, or when one attempt at a non-trivial artifact would lock in the wrong shape. N candidates attempt the same task, a judge panel picks a base, the best parts of the others are grafted in. |
| [`/astack:swarm`](skills/swarm/SKILL.md) | typed | Use for /swarm, 'swarm this', parallel coverage, races, gauntlets, verification lanes, or exploring several options at once. Fans out N lanes from one brief schema and reduces them to one verdict. |
| [`/astack:figure-it-out`](skills/figure-it-out/SKILL.md) | typed | Use for /figure-it-out, 'figure it out', a large migration, an ambitious cross-platform change, work reviewed after stepping away, or when no narrower playbook fits. Designs an auditable run as a Workflow script with one lane per platform, then executes it. |
| [`/astack:recall`](skills/recall/SKILL.md) | typed | Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work. Rebuilds working context from your Claude and Codex transcripts, live git and gh state, and the shared record, then returns a short brief. |
| [`/astack:reflect`](skills/reflect/SKILL.md) | typed | Use when the user says 'reflect' or /reflect after a session. Three reviewers read the transcript through different lenses, a synthesizer filters their learnings, and each accepted one becomes a concrete edit to a skill the session used, applied only after approval. |
| [`/astack:show-me-your-work`](skills/show-me-your-work/SKILL.md) | typed | Use for /show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away. Keeps one TSV decision trail (what, why, evidence, result), audits it against the transcript, and gets an independent review before handing back. |
| [`/astack:ketchup`](skills/ketchup/SKILL.md) | typed | Catch the user up on what changed in this chat since their last message, in plain words. Lists every call waiting on them with what they need to decide it from the reply alone. Use for /ketchup, 'catch me up on this chat', or 'what needs me'. |
| [`/astack:automate-me`](skills/automate-me/SKILL.md) | typed | Use for 'automate me', 'create or update my -mode skill', 'capture my working style as a skill', or wanting agents to work the way the user does. Mines recent transcripts, asks a few questions, and drafts or revises a personal <handle>-mode skill. |
| [`/astack:bro`](skills/bro/SKILL.md) | typed | Use for 'bro', 'say that simpler', 'no jargon', 'what does that mean'. Restates the last message in plain human language. |
| [`/astack:in-your-own-words`](skills/in-your-own-words/SKILL.md) | typed | Restate in your own words what you think the user's goals are and what problem they're trying to solve. Use for /in-your-own-words, or before work when the goal could be read two ways. |

### Mobile, stack and performance

| Skill | Loads | Description |
|---|---|---|
| [`/astack:control-mobile`](skills/control-mobile/SKILL.md) | auto | Drive iOS simulators and Android emulators like a user through agent-device. Boot, install, launch against astack-mock, deep link, tap, type, read the accessibility tree, screenshot, record, logs, perf. Use whenever a task needs to see, reproduce, or prove mobile app behavior. |
| [`/astack:astack-mock`](skills/astack-mock/SKILL.md) | auto | End-to-end mock API and database for on-device verification. Use for mock scenarios, seed data, empty or error states, X-Mock-Scenario, or pointing a simulator, emulator or web app at a local API. |
| [`/astack:rust-core`](skills/rust-core/SKILL.md) | auto | Opt-in shared Rust core for iOS, Android and web through UniFFI and wasm-bindgen. Use when adding or changing a Rust crate shared across platforms, an FFI boundary, XCFramework, cargo-ndk, jniLibs or a WASM build. |
| [`/astack:swift`](skills/swift/SKILL.md) | auto | Swift and SwiftUI rules for iOS 17+ and Swift 6. Observation, strict concurrency, typed navigation, GRDB, HIG and Liquid Glass, performance (signposts, lazy containers, image decoding), and the Mock build wiring. Use when reading, writing, or reviewing any .swift file or iOS UI. |
| [`/astack:android`](skills/android/SKILL.md) | auto | Kotlin and Jetpack Compose rules. UDF, ViewModel and StateFlow, offline-first Room, Navigation 3, Metro or Hilt, Material 3, performance (Baseline Profiles, R8, stability, reportFullyDrawn), and mock buildType wiring. Use when reading, writing, or reviewing any .kt or .kts file or Android UI. |
| [`/astack:rust`](skills/rust/SKILL.md) | auto | Rust rules for crates, the mock server and the shared core. Use when reading, writing or reviewing any .rs file or Cargo.toml. |
| [`/astack:typescript`](skills/typescript/SKILL.md) | auto | TypeScript rules for types, narrowing and boundaries. Use when reading, writing or reviewing any .ts or .tsx file. |
| [`/astack:benchmark`](skills/benchmark/SKILL.md) | auto | Vet a performance number before you report or act on it. Use when you run a benchmark, measure cold start, frames, memory, binary size or latency, or claim a speedup or regression on device, web, Rust or a server. |
| [`/astack:create-verification-skill`](skills/create-verification-skill/SKILL.md) | typed | Generate a project-local verify-<app> skill that drives the real app like a user (web, CLI, API, iOS, Android) against astack-mock, with a feature map. Use for /astack:create-verification-skill or when a repo has no scripted way to prove behavior. |
| [`/astack:maintain-verification-skill`](skills/maintain-verification-skill/SKILL.md) | typed | Upkeep pass for a project's verify-<app> skill and feature map. Workflow fan-out of source readers per feature, one live pass per surface, at most one PR of proven fixes. Use for /astack:maintain-verification-skill or "audit the verify skill". |

## Credit and license

astack is a fork of [pstack](https://github.com/cursor/plugins/tree/main/pstack) by [Lauren Tan (poteto)](https://x.com/poteto). The router, playbooks, principles and most thinking skills started as hers. MIT, see [LICENSE](LICENSE). [UPSTREAM.md](UPSTREAM.md) records the last pstack commit astack was compared with.
