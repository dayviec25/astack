# Add a note

A user types a note in the composer on the list screen and adds it. The note appears at the top of the list, survives a relaunch, and a server error leaves the draft in place with an error message.

## Sub-features

- `add-list` adds a note from the populated list.
- `add-empty` adds the first note from the empty state.
- `add-persist` keeps the note after a relaunch.
- `add-error` shows the error state when the server rejects the write.

## How to get to it (user POV)

- Open the app. The composer sits above the list.
- Open the deep link `notes://new`, which focuses the composer.

## Driving it with agent-device

Preconditions:

- Both sessions are at the baseline.
- No note is titled `Buy milk`.

- **Type.** Fill the composer. `agent-device fill 'id="notes.input"' "Buy milk" --session <s>`. `get text 'id="notes.input"'` returns `Buy milk` (both).
- **Add.** Press add. `agent-device press 'id="notes.add"' --session <s>`. `wait text "Buy milk" 3000` succeeds inside `id="notes.list"` (both).
- **Second view.** `curl -sG 127.0.0.1:8787/__mock/db --data-urlencode 'sql=SELECT title FROM notes' -H 'X-Mock-Scenario: default@<platform>'` lists `Buy milk` once (both).
- **Persist.** Relaunch with `-MOCK_SCENARIO default@<platform>`. `agent-device open app.notes --relaunch --session verify-ios` on iOS. `agent-device open app.notes.mock --relaunch --session verify-android` on Android. `wait text "Buy milk" 3000` (both).
- **Empty.** Relaunch with `-MOCK_SCENARIO empty@<platform>`. `wait 'id="notes.empty"' 3000`, then repeat Type and Add (both).
- **Error.** Relaunch with `-MOCK_SCENARIO error@<platform>`. Repeat Type and Add. `wait 'id="notes.error"' 3000`, and `get text 'id="notes.input"'` still returns `Buy milk` (both).
- **Deep link.** iOS: `agent-device open "notes://new" --session verify-ios --platform ios`. Android: `agent-device open "notes://new" --session verify-android --platform android`. `get attrs 'id="notes.input"'` reports `focused` (both).
- **Proof.** `agent-device screenshot .astack/runs/<run-id>/<platform>/add-list-composer.png --session <s>` with the list visible, plus the `wait`, `get`, and `curl` output above.

## Gotchas

- The Android launch arguments are intent extras in the `=` form: `--launch-args=-e --launch-args=MOCK_SCENARIO --launch-args=empty@android`. iOS takes `--launch-args -MOCK_SCENARIO --launch-args empty@ios`.
- `notes.add` is disabled while the composer is empty. Fill first.
- The `error` scenario fails every write. Relaunch with `default@<platform>` before the next recipe.
- Notes added in `default@<platform>` stay in the mock until `POST /__mock/reset` with that `X-Mock-Scenario`. The lead runs it in cleanup, after both sessions finish.
