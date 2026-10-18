# Notes verification map

This directory is the maintained source for verifying Notes on iOS and Android. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- astack-mock runs on `http://127.0.0.1:8787` with scenario `default`, which seeds `Groceries` and `Trip plan`. `curl -s 127.0.0.1:8787/__mock/scenario` names it.
- Android reaches the mock through `adb reverse tcp:8787 tcp:8787`.
- iOS: the Mock build of `app.notes` is installed and open in session `verify-ios` on an iPhone simulator, launched with `-API_BASE_URL http://127.0.0.1:8787 -MOCK_SCENARIO default@ios`.
- Android: the `mock` build of `app.notes.mock` is installed and open in session `verify-android` on an Android emulator, with the same values as intent extras and `MOCK_SCENARIO` `default@android`.
- Both sessions show `id="notes.list"`. Doctor passes.

## Driving conventions

- Start every recipe from the baseline unless its preconditions say otherwise.
- Selectors: `id="..."`, then `label="..."`, then a fresh ref. Coordinates only with a fresh screenshot and a written reason.
- One stateful command at a time per session. The two sessions may run in parallel.
- When both sessions share the mock, change scenarios only through `-MOCK_SCENARIO <name>@<platform>` and a relaunch, never `POST /__mock/scenario`.
- Android animations are off for the run and restored in cleanup.

## Proof and skip reporting

- Each named expectation is proved by `wait`, `is`, or `get` output, not a screenshot alone.
- A mutation is proved through a second view: relaunch and read it again, and read `GET /__mock/db?sql=SELECT * FROM notes` with the session's `X-Mock-Scenario`.
- Artifacts go to `.astack/runs/<run-id>/<platform>/` and are named `<sub-feature>-<entry-point>`.
- An unreachable path is reported with the command tried and the unmet precondition. A skipped entry point is never reported as verified through another one.

## Feature entry contract

Each feature file starts with an H1 and one paragraph of user-visible behavior, then exactly four H2s in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with agent-device`, `Gotchas`. The driving section opens with `Preconditions:`, then labeled steps pairing a user action, an exact command, and the observable result. Steps that differ by platform get an iOS line and an Android line. Steps that don't end with `(both)`. Keep implementation details out.

## Features

- [Add a note](./add-note.md) covers adding from the list, the empty state, persistence across relaunch, and the server error state.
