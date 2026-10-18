---
name: astack-mock
description: End-to-end mock API and database for on-device verification. Use for mock scenarios, seed data, empty or error states, X-Mock-Scenario, or pointing a simulator, emulator or web app at a local API.
---

# astack-mock

One Rust binary serves the app's API from an in-memory SQLite database per scenario. iOS, Android and web hit it over real HTTP, so one fixture set covers every platform. Scenarios and seeds are dev-environment data, not tests. `skills/no-tests/SKILL.md` does not apply to them.

## Set it up once per repo

1. Copy `${CLAUDE_PLUGIN_ROOT}/templates/mock/` to `mock/` at the repo root.
2. Write `mock/openapi.yaml` first. It is the contract. Generate app clients from it. Never hand-write DTOs that the spec already defines.
3. Put the tables in `mock/schema.sql`. It runs before every scenario's seed.
4. Build with `(cd mock && cargo build --release)`. Run cargo from inside `mock/` so rustup picks up the pinned toolchain in `mock/rust-toolchain.toml`.
5. Run `mock/target/release/astack-mock --dir mock --scenario default --now 2026-01-01T00:00:00Z`.

Flags: `--dir` (default `mock`), `--port` (default 8787), `--scenario` (default `default`), `--now <rfc3339>` freezes the clock and advances it 1 s before each write. It binds 127.0.0.1 only.

## Layout

| Path | Holds |
|---|---|
| `openapi.yaml` | The contract the apps and the mock share |
| `schema.sql` | Tables, run first for every scenario |
| `scenarios/<name>/seed.sql` | Rows for that scenario. Call `mock_now()` for timestamps |
| `scenarios/<name>/routes.json` | Routes for that scenario, matched in order. Without this file the scenario uses `scenarios/default/routes.json` |

A route is either SQL or static. Fields: `method` (`*` matches any), `path` (`:id` captures a segment, a trailing `*` matches the rest), then one of:

- `sql`. Named parameters bind from the query string, then top-level JSON body fields, then path captures. A later source overrides an earlier one. Rows come back as a JSON array. `"one": true` returns the first row or 404. `RETURNING` makes writes echo the row.
- `body`. A static JSON body.

Both take `status` (default 200) and `delayMs`. Use `delayMs` to hold the loading state on screen long enough to verify it.

## Scenarios

Give every case of a screen's state type its own scenario: `default` (content), `empty`, `error`, plus any the feature needs (`large-feed` for perf, `first-call-fails`). Name them in kebab case. The `error` template answers 503 to everything except `/health`.

## Control endpoints

| Call | Does |
|---|---|
| `GET /__mock/scenario` | Active scenario and the ones on disk |
| `POST /__mock/scenario {"name":"empty"}` | Re-seed that scenario from disk and make it active |
| `POST /__mock/reset` | Re-seed the active scenario, or the one in `X-Mock-Scenario` |
| `GET /__mock/requests?limit=50` | Request journal: method, path, query, body, status, ms, scenario |
| `DELETE /__mock/requests` | Clear the journal |
| `GET /__mock/db?sql=SELECT…` | Run SQL against the scenario's database. No `sql` lists the tables |

`X-Mock-Scenario: <name>` on any request overrides the active scenario for that request. Each scenario keeps its own database, so an iOS simulator and an Android emulator can run different scenarios against one server. `<name>@<lane>` (`default@ios`) gets its own database seeded from `<name>`, so parallel lanes on one scenario never see each other's writes. Every reload re-reads the files on disk, so edit a seed or route and POST the scenario again. No restart needed.

## Point the apps at it

- **iOS.** Wire it per `skills/swift/SKILL.md` (Mock wiring). Launch args are `-API_BASE_URL <url> -MOCK_SCENARIO <name>`.
- **Android.** Wire it per `skills/android/SKILL.md` (Mock wiring). Run `adb reverse tcp:8787 tcp:8787` once per emulator boot so `127.0.0.1` works. Launch extras are `-e API_BASE_URL <url> -e MOCK_SCENARIO <name>`.
- **Web.** Point the dev server's API base URL at `http://127.0.0.1:8787`. Do not keep a second fixture set in MSW.

Mock overrides compile only into the Mock configuration on iOS and the `mock` build type on Android. A release build cannot contain the mock URL.

## Loop during verification

1. Start the mock once per session with `--now`, in the background.
2. Flip with `curl -s -XPOST localhost:8787/__mock/scenario -d '{"name":"empty"}' -H 'content-type: application/json'`, or launch the app with `-MOCK_SCENARIO`.
3. Drive the app per `skills/control-mobile/SKILL.md`.
4. Prove side effects through a second view. `GET /__mock/requests` shows what the app sent. `curl -sG 127.0.0.1:8787/__mock/db --data-urlencode 'sql=SELECT * FROM <table>' -H 'X-Mock-Scenario: <scenario>'` shows what the server stored.
5. `DELETE /__mock/requests` and reset before the next flow.

Never fake a state by writing app storage or calling hidden methods. Change the scenario instead.
