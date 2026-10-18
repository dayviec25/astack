---
name: control-mobile
description: Drive iOS simulators and Android emulators like a user through agent-device. Boot, install, launch against astack-mock, deep link, tap, type, read the accessibility tree, screenshot, record, logs, perf. Use whenever a task needs to see, reproduce, or prove mobile app behavior.
---

# Control mobile

This is astack's contract for driving mobile apps: bring up, drive, prove, keep evidence, clean up. Command syntax is not here. It comes from the installed CLI.

When the repo has a verify skill (`.claude/skills/verify-<app>/`), follow it first. It holds the app's build commands, IDs, scenarios, and feature map. Without one, take build commands, app IDs, and scenarios from the project README. This skill covers what it leaves out.

## 1. Version and help

Run `agent-device --version`. astack needs 0.18.3 or newer. If it is older or missing, stop and tell the user. Never install or upgrade agent-device yourself.

Before the first command in a session, read `agent-device help workflow`. Escalate only when the task needs it:

| Need | Topic |
|---|---|
| Logs, network, alerts, traces, flaky runtime | `agent-device help debugging` |
| React Native, Expo, Metro, LogBox | `agent-device help react-native` |
| RN components, renders, rerender profiles | `agent-device help react-devtools` |
| RN JS heap growth and retainers | `agent-device help cdp` |
| Physical device or signing | `agent-device help physical-device` |
| Exploratory QA report | `agent-device help dogfood` |
| Flags of one command | `agent-device help <command>` |

## 2. Bring up

1. Doctor: `agent-device doctor --platform ios` and `--platform android`, plus `--app <id>` once the build is installed. Run it again after any drive that surprised you. On a fresh machine it also warms the iOS runner.
2. Mock: unless it already runs, start astack-mock with the scenario the task names (`skills/astack-mock/SKILL.md`). It owns the port, the scenario API, the Android `adb reverse` step, and the launch arguments that point the app at it.
3. Build the Mock configuration with the repo's own command (the verify skill or README), with build output under `.astack/runs/<run-id>/` (`-derivedDataPath` on iOS). Install it with `agent-device install` and an absolute artifact path. A relative path resolves against the agent-device daemon's directory, not your shell's.
4. Open one named session per platform: `verify-ios` and `verify-android`, with `--device <name>`, `--relaunch` and the mock launch arguments. Never target `booted`: a physical device may be booted too. Android extras need the `=` form, `--launch-args=-e --launch-args=MOCK_SCENARIO --launch-args=<name>`, because a bare `-e` parses as a flag. Write `--session <name>` literally on every command in that flow. zsh does not word-split a variable holding it.
5. Confirm the right build is in front with `snapshot -i` before the first action. A similar screen from a production install is not your build.

If repo rules forbid building or booting devices, stop here and list the verification still owed.

## 3. Drive

- **Handles.** `id="..."` first, then `label="..."`, then a ref from a fresh `snapshot -i`. Coordinates only after a fresh screenshot, with the reason written down.
- **IDs are code.** iOS `.accessibilityIdentifier`. Compose `Modifier.testTag` with `testTagsAsResourceId = true` at the root. React Native `testID`. Name them `screen.element`, lowercase and unique per screen, with the item ID last for rows (`notes.row.<id>`). Both platforms use the same ID for the same control. A control with no ID is a gap in the app. The engineer adds it in the change. The verifier reports it.
- **Entry points.** Reach screens the way users do: tab, navigation, deep link, push (`agent-device push`). Drive every entry point the feature map lists.
- **One writer per session.** Stateful commands in one session run serially. The iOS and Android sessions may run in parallel.
- **Scenario per app when lanes share a mock.** Two lanes on one mock select scenarios through the launch argument with `--relaunch`, using a lane name (`default@ios`, `skills/astack-mock/SKILL.md`). Never flip the global scenario or reset it while another lane runs.
- **Real user paths only.** Arrange state through mock scenarios, seed data, launch arguments, deep links, `agent-device settings`, and test accounts. Never write internal state, call hidden methods, or edit app storage to make a check pass.
- **Flake control.** Android animations off for the run. `wait` with a timeout, never sleep.

## 4. Prove

- A named expectation is proved by `wait`, `is`, or `get` output that names the exact text or ID. Run `wait` with `--json`: a passing `wait` prints nothing in text mode. A screenshot alone proves only what is unambiguous in it.
- Absence (a filtered-out row, a deleted note) is proved by `is hidden` or `wait` failing with `Selector did not match`, plus a fresh `snapshot -i` in the evidence that lacks the element.
- Right after a `fill`, `get text` can echo the filled string instead of the target's text. Prove row text with `wait text` or the node's `value`.
- A mutation is proved through a second view: reopen the screen, relaunch the app, or read the mock (`GET /__mock/db?sql=…` and `GET /__mock/requests`, forms in `skills/astack-mock/SKILL.md`).
- `agent-device network dump` only sees requests the app logs. The mock request journal is the reliable record of what the app sent.
- Perf claims follow `skills/benchmark/SKILL.md`.
- The verification rule and claim labels live in `skills/astack-mode/SKILL.md`.

## 5. Evidence

Write everything to `.astack/runs/<run-id>/<platform>/`, which stays out of git. Report that path. Per feature and platform, capture:

- the action and the resulting state (`diff snapshot -i` after a mutation)
- a screenshot with enough app chrome to show which app it is
- the verbatim `wait`/`is`/`get` output for each expectation
- a recording around the full repro for a bug fix
- the second-view read for each mutation

Name the file after the feature ID and entry point. Verdicts are **pass**, **fail**, or **unreachable**. Unreachable carries the missing precondition and the route tried. A path you skipped is never reported as verified through a different path.

## 6. Cleanup

Close the sessions you opened. Restore Android animations. Reset the mock scenario you changed. Remove data you created outside the mock. Shut down only devices you booted. Never kill by process name. Then confirm the evidence is still at its path.

## Platform traps

- iOS has no system back. Use the app's back control or `gesture swipe right-edge`. Android uses `back`, and `back --system` for system back.
- A Compose `testTag` is invisible to agent-device unless `testTagsAsResourceId` is on at the root. Check that flag before blaming the selector.
- The Android emulator reaches the host mock only after `adb reverse`, and it resets when the emulator reboots.
- After booting an emulator, wait until `adb shell getprop sys.boot_completed` prints `1`. A cold boot can still raise a System UI ANR dialog that blocks every press. Clear it with `agent-device alert dismiss` and let the load settle.
