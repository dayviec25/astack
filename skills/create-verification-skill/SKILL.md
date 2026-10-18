---
name: create-verification-skill
description: Generate a project-local verify-<app> skill that drives the real app like a user (web, CLI, API, iOS, Android) against astack-mock, with a feature map. Use for /astack:create-verification-skill or when a repo has no scripted way to prove behavior.
disable-model-invocation: true
---

# Create a verification skill

Generate `.claude/skills/verify-<app>/`: a committed skill that launches the real app, drives a feature the way a user does, and captures proof. Also add the Codex link `.agents/skills/verify-<app> -> ../../.claude/skills/verify-<app>`. Write for the next agent. It reads the skill cold, mid-task, with no memory of the app.

## 1. Interview the repo

Answer from the code. Ask the user only what you cannot observe.

- **Surface.** What a user touches. Pick the primary one and note the rest. A shared layer (Rust core, RN JS, KMP, BFF) needs proof on every surface that uses it.
- **Run.** The repo's own build and start commands, read from README, Makefile, Fastfile, `package.json`, CI. Ports, env vars, auth.
- **Backend.** Whether the app talks to an API. If it does, it runs against astack-mock (`skills/astack-mock/SKILL.md`). Note the scenarios that exist and the ones the features need. A missing scenario is a gap to add, not a reason to hit a real backend.
- **Sign in.** A path an agent drives alone: a mock-seeded account, a fixed PIN, a dev login deep link. Real credentials or email waits are a last resort.
- **Drive.** Existing harnesses first. Otherwise use the branch for the surface below.
- **Stable handles.** List the handle mechanism and which key controls have one. Missing handles are gaps in the app, named as such.
- **Entry points.** Every way a user reaches each feature.
- **Isolate.** Whether two runs can share an instance or a mock. If not, say so. Refusing to double-drive beats corrupting someone's session.

If the checkout doesn't build or start, fix that or report it before generating.

### Surface branches

| Surface | Drive | Handles | Launch adds |
|---|---|---|---|
| iOS, Android | `skills/control-mobile/SKILL.md`, sessions `verify-ios` and `verify-android` | `accessibilityIdentifier`, Compose `testTag` + `testTagsAsResourceId`, RN `testID` | Mock build config, install, open with `--relaunch` and mock launch arguments, a ready marker ID on the first screen. Per-platform lines when commands differ. |
| Web | The repo's Playwright setup, else the browser tools in the session | ARIA roles and accessible names, `data-testid` | Dev server pointed at the mock base URL, a ready URL. |
| CLI, TUI | A fresh tmux or PTY session per drive | Prompt strings, exit codes, `--json` output | Build the binary once. Mock base URL through env. |
| API | `curl` | Routes and response fields | The service pointed at the mock for its own upstreams. |

## 2. Generate `SKILL.md`

Frontmatter: `name: verify-<app>` and a description naming the app, its surfaces, and when to use it. Without frontmatter it never registers. Sections, each filled from the interview, no placeholders:

- **Launch.** Boot astack-mock with the named scenario first and wait for it to answer. Then build, start, or install the app pointed at it, per surface. Name the ready signal. Name the teardown.
- **Doctor.** One read-only check: the mock answers with the expected scenario, the app is up, the build is the expected one, the port or session is ours, sign-in holds. For mobile it includes `agent-device doctor --platform <p> --app <id>`. Run it first and whenever anything looks off.
- **Drive.** Real commands and selectors from this repo.
- **Evidence.** Proof goes to `.astack/runs/<run-id>/<surface>/`. Proof standards: the real user path, never internal setters or test-only endpoints. The action and the resulting state. Side effects through a second view per `skills/control-mobile/SKILL.md` §4 Prove. Mock only at a boundary the app already has. Verify what a dry-run actually skips by observing it.
- **Cleanup.** Stop what the run started, never by process name. Reset the mock scenario. Evidence survives cleanup.
- **Helpers.** Any shipped script is executable and its invocation is in the skill body.

## 3. Seed the feature map

Write `features/README.md` and one file for each of the top 3 to 5 features, from routes, screens, commands, and docs. Follow `references/feature-map-example/`. Each feature file has an H1, one paragraph of user-visible behavior, then exactly four H2s: `Sub-features`, `How to get to it (user POV)`, `Driving it with <harness>`, `Gotchas`. On mobile, a step gets an iOS line and an Android line when they differ, and one line ending `(both)` when they don't. A proof that drives one entry point is incomplete when the map lists others.

## 4. Prove it before handover

Run the generated skill once end to end: launch, doctor, drive one mapped feature on every surface it names, capture evidence, clean up, then confirm the evidence still exists. Run cleanup after every failed attempt too. A skill that never ran is a draft. If repo rules forbid building, ask once, and hand it over marked as a draft.

## 5. Point at upkeep

Name `/astack:maintain-verification-skill` for keeping the map honest. Suggest a cadence only if asked.
