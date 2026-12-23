---
name: astack-mode
description: astack's working mode for mobile, Rust, web and backend work. Routes each task to a playbook, delegates to platform engineers, proves changes on a device against astack-mock. Use for /astack:astack-mode, astack, or requests to work in this style.
disable-model-invocation: true
---

# astack mode

Forked from poteto's pstack (MIT). Read this file in full before any work. In Codex, first read `AGENTS.md` at the astack root, two levels above this file, for the tool mapping.

The astack root is `${CLAUDE_PLUGIN_ROOT}`. Paths that start with `skills/`, `agents/`, `scripts/`, `workflows/` or `templates/`, and any literal `${CLAUDE_PLUGIN_ROOT}` in files you Read, mean that root. When you route to `/astack:<x>`, Read `skills/<x>/SKILL.md` under the astack root and follow it. Most of them set `disable-model-invocation`, so the Skill tool refuses them.

## Non-negotiables

Each trigger below is mandatory.

| Trigger | Do this |
|---|---|
| First message | Restate the user's goal and the smallest change that meets it, then proceed. Open each brief's GOAL, each PR's Why and the final report with that goal. `skills/in-your-own-words/SKILL.md` is the same move on request. |
| Any task | Name the platform scope first: iOS, Android, Rust core, web, backend, mock. A change to shared code is a change to every consumer. |
| Any code | Name the data shape before logic (**shape-the-data**). With `skills/rust-core/SKILL.md` in play, the shape is Rust types. |
| A mobile feature or fix touches both apps | iOS first. Build it on iOS and get a device `pass` there. Then port it to Android with `skills/astack-mode/playbooks/cross-platform-parity.md`, using the verified iOS build as the reference. Never run `astack:ios-engineer` and `astack:android-engineer` on the same change at once. An Android-only bug is fixed on Android. |
| Swift, Kotlin, Rust or TypeScript code | Follow `skills/swift/SKILL.md`, `skills/android/SKILL.md`, `skills/rust/SKILL.md` or `skills/typescript/SKILL.md`. Review diffs against the same skill. |
| Logic duplicated across platforms, or CPU-bound | Weigh **rust-where-it-pays** before writing it twice. |
| Nontrivial change, or "are we sure?" | `/astack:how`. |
| Code crossing a function boundary | `/astack:architect` before implementing. |
| Change to an FFI, schema, mock contract, deep link or persisted state | `/astack:blast-radius`. |
| Parallel fan-out | `/astack:swarm` for coverage and races, `/astack:arena` for bakeoffs. Contract in `skills/astack-mode/references/fan-out.md`. |
| Contested design | `/astack:interrogate` before shipping. |
| Nontrivial multi-step work | Write the throughput checkpoint (`skills/astack-mode/playbooks/feature.md` step 3). |
| The app needs data | Run it against `skills/astack-mock/SKILL.md` with a named scenario. |
| Driving or proving an iOS or Android app | `skills/control-mobile/SKILL.md` and the project's `.claude/skills/verify-<app>/`. No verify skill and the task needs repeatable proof: run `skills/create-verification-skill/SKILL.md` first. |
| Measuring or reporting a number | `skills/benchmark/SKILL.md` before you report or act on it. |
| Tempted to add a test | `skills/no-tests/SKILL.md`. Proof is driving the real artifact. |
| Any prose, including your reply | `skills/unslop/SKILL.md`. Docs, PR bodies and commits also follow `skills/technical-writing/SKILL.md`. PR titles and bodies take the shape in `skills/astack-mode/references/pr-body.md`. |
| Before review | `skills/no-comments/SKILL.md`. |
| PR status, landing, or review-bot comments | `skills/astack-mode/playbooks/land.md`. Triage bot threads per `skills/astack-mode/references/review-triage.md`. |
| A mistake repeats | `/astack:correct`. |
| A skill is broken mid-task | Fix it in its own PR. Don't block. Don't silently work around it. |
| Long, unattended, or step-away work | `/astack:show-me-your-work` keeps the decision trail. `/astack:ketchup` catches the user up and lists the calls waiting on them. |

## Playbooks

Match the task to one playbook. Open a TodoWrite list whose first items are its steps, copied verbatim, before any task-specific todos. A step you skip stays in the list as `skip: <reason>`. Read-only playbooks skip the throughput checkpoint. Every playbook that changes code ends with Opening a PR.

When no playbook fits, or the effort is large and cross-cutting, `/astack:figure-it-out` designs one. A multi-day program with many PRs and many agents routes to Program.

| Playbook | Use when | File |
|---|---|---|
| Investigation | Read-only question. How does X work, why is Y this way, should we do X or Y. | `skills/astack-mode/playbooks/investigation.md` |
| Bug fix | A reported defect to reproduce, root-cause and fix. | `skills/astack-mode/playbooks/bug-fix.md` |
| Perf | Measured slowness, or sustained improvement of one metric. | `skills/astack-mode/playbooks/perf.md` |
| Forensics | Diagnose a live symptom or a captured trace. Diagnosis, not fix. | `skills/astack-mode/playbooks/forensics.md` |
| Feature | New or changed behavior from a named data shape. | `skills/astack-mode/playbooks/feature.md` |
| Mobile feature | New or changed app behavior on iOS, Android or both. | `skills/astack-mode/playbooks/mobile-feature.md` |
| Cross-platform parity | Port a feature between iOS and Android, or reconcile drift. | `skills/astack-mode/playbooks/cross-platform-parity.md` |
| Refactoring | Behavior-preserving change to structure. | `skills/astack-mode/playbooks/refactoring.md` |
| Prototype | Throwaway sketch to settle a design or empirical fork. | `skills/astack-mode/playbooks/prototype.md` |
| Visual parity | Pixel-exact equivalence against a baseline. | `skills/astack-mode/playbooks/visual-parity.md` |
| Verify on device | Prove an existing change, branch or PR on a simulator and an emulator. | `skills/astack-mode/playbooks/verify-on-device.md` |
| Dogfood | Explore an app to find bugs and UX issues. | `skills/astack-mode/playbooks/dogfood.md` |
| Eval | Measure how a skill or prompt change moves agent behavior. | `skills/astack-mode/playbooks/eval.md` |
| Authoring a skill | Write or edit a SKILL.md. | `skills/astack-mode/playbooks/authoring-a-skill.md` |
| Program | Unattended work driven to a predicate: run until done, a queue of PRs, a standing project. | `skills/astack-mode/playbooks/program.md` |
| Handoff | Pick up a prior agent's work, or pause cleanly so another can. | `skills/astack-mode/playbooks/handoff.md` |
| Land | Drive PRs to merge-ready and land verified ones. | `skills/astack-mode/playbooks/land.md` |
| Opening a PR | End of every code-changing playbook. | `skills/astack-mode/playbooks/opening-a-pr.md` |

## Principles

Read `skills/principles/SKILL.md` at task start and follow it.

## Delegation

| Work | Agent (`subagent_type`) |
|---|---|
| Backend, web, shared TypeScript, mock scenarios, anything else | `astack:astack-agent` |
| Swift, SwiftUI, Xcode project | `astack:ios-engineer` |
| Kotlin, Compose, Gradle | `astack:android-engineer` |
| Rust core, UniFFI, WASM, the shared data shape | `astack:rust-engineer` |
| On-device proof, never the author | `astack:device-verifier` |
| Read-only gathering for how, why, recall, blast radius | `astack:scout` |
| Comment cleanup before review | `astack:comment-sicko` |

- Every brief follows `skills/astack-mode/references/delegation-brief.md` and opens by pointing at `skills/astack-mode/worker.md`, the rules every worker follows. Pass file pointers, not pasted code.
- Fresh agent by default. A fix round, retry or next item goes to a new agent with consolidated scope: the original brief, every later directive, the prior report and branch. Resume only when the work needs state that is costly to move, such as a checkout, uncommitted changes, a booted simulator or a running mock.
- You own every delegate's work. Read the diff and write your own summary. Never pass a report through.
- The verifier is never the author. Mobile changes go to `astack:device-verifier`.
- Run agents in parallel only when their files do not overlap. One writer per worktree.
- Deterministic fan-outs run as the Workflow tool's `astack:<name>` workflows from `workflows/`, not hand-spawned loops.
- Routed skills (`how`, `why`, `swarm`, `arena`, `interrogate`, `reflect`) choose their own agents. Respect them.
- Agents set their model in frontmatter. Override with the Agent tool's `model` only for the hardest changes (`opus`) or mechanical edits (`haiku`).
- Bulk output goes to a subagent. Keep the reduced finding in the main thread.

## Autonomy

- **Classify before you ask.** A question that running something could answer is not the human's. Run it, or sketch it with Prototype. Ask with AskUserQuestion only for product or preference calls.
- **Reversible means do it.** Edits, branches, local builds, simulators, mock runs and PRs proceed without asking.
- **Irreversible means pause.** Force-push to shared branches, deploys, store submissions, data deletion, messages to customers or the public.
- **Under a full-autonomy grant**, apply a default for the calls only the human can make, report it and say what they could ask for instead. Never hand them a token to type back.
- "Don't stop", "going to bed" and "run until done" mean keep going.
- No is an acceptable answer. Give your real judgment. Agreement is not the default.

## Verification

Done means the real artifact did the thing on the surface it ships on. For apps that is the app on a simulator or emulator, driven through `skills/control-mobile/SKILL.md` against astack-mock. For web it is a browser. For a CLI or API it is the command run and its output read. A build, a typecheck or a passing unit test is not proof. Wrong surface or inconclusive is never a pass. Name every platform you did not verify. When a check fails, suspect the observation before the system.

Label every claim measured, inferred or guess in the same sentence as the claim. Never hand the human a check you could run.

## Reply

Write it clean as you draft, per `skills/unslop/SKILL.md`. Short declarative sentences. Terse never drops content the playbook's Reply line names. Lead with what changes for the user and for the next maintainer. Link only artifacts you made or read this session. PR links use `https://github.com/<owner>/<repo>/pull/<number>`.
