# notes

A notes app that exercises the full astack loop. A Rust core (`core/`, crate `notes-core`) parses and searches notes. SwiftUI (`ios/`) and Compose (`android/`) apps call it through UniFFI and load notes from astack-mock (`mock/`).

| Path | Holds |
|---|---|
| `core/` | `parse_notes(json) -> Vec<Note>`, `search(notes, query) -> Vec<Note>`. Build scripts from `templates/rust-core/` with `LIB=notes_core`, `MODULE=NotesCore` |
| `mock/` | `openapi.yaml`, `schema.sql`, scenarios `default`, `empty`, `error` |
| `ios/` | XcodeGen `project.yml`, configs Debug, Mock, Release, scheme `Notes-Mock` |
| `android/` | Gradle wrapper, build types debug, mock, release |

Run every command from the repo root unless it starts with `cd`.

## 1. Build the core

The core's `rust-toolchain.toml` pins Rust and its targets. `rustup` installs them on first build. Android needs `cargo install cargo-ndk` and an NDK 27.

```sh
examples/notes/core/build-ios.sh
ANDROID_NDK_HOME=~/Library/Android/sdk/ndk/27.1.12297006 examples/notes/core/build-android.sh
```

Output lands in `core/out/`, which both apps read in place. Fast simulator loop: `PROFILE=dev TARGETS=aarch64-apple-ios-sim`. Fast emulator loop: `PROFILE=dev ABIS=arm64-v8a`.

## 2. Start the mock

```sh
(cd templates/mock && cargo build --release)
templates/mock/target/release/astack-mock --dir examples/notes/mock --now 2026-01-01T00:00:00Z
```

Build from inside `templates/mock` so its `rust-toolchain.toml` applies. It serves `http://127.0.0.1:8787`. Check it with `curl -s localhost:8787/notes`.

Flip the scenario for every client:

```sh
curl -s -XPOST localhost:8787/__mock/scenario -H 'content-type: application/json' -d '{"name":"error"}'
```

## 3. iOS

```sh
brew install xcodegen
cd examples/notes/ios && xcodegen generate
DD="$(git rev-parse --show-toplevel)/.astack/runs/notes/dd"
SIM=$(xcrun simctl list devices available | grep -m1 'iPhone 17 Pro (' | grep -oE '[0-9A-F-]{36}')
xcodebuild -project Notes.xcodeproj -scheme Notes-Mock -configuration Mock \
  -destination "platform=iOS Simulator,id=$SIM" -derivedDataPath "$DD" build
xcrun simctl bootstatus "$SIM" -b
xcrun simctl install "$SIM" "$DD/Build/Products/Mock-iphonesimulator/Notes.app"
xcrun simctl launch "$SIM" dev.astack.notes.mock -MOCK_SCENARIO default
```

Build output goes outside the repo, and every `simctl` call names the simulator by UDID rather than `booted`. Bundle id `dev.astack.notes.mock`. The Mock config bakes in `http://127.0.0.1:8787`. Override with `-API_BASE_URL <url>`.

## 4. Android

```sh
cd examples/notes/android
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
echo "sdk.dir=$HOME/Library/Android/sdk" > local.properties
./gradlew assembleMock
~/Library/Android/sdk/emulator/emulator -avd Pixel_4a &
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done
adb reverse tcp:8787 tcp:8787
adb install -r app/build/outputs/apk/mock/app-mock.apk
adb shell am start -n dev.astack.notes.mock/dev.astack.notes.MainActivity -e MOCK_SCENARIO default
```

`iPhone 17 Pro` and `Pixel_4a` are example devices. Use any simulator from `xcrun simctl list devices available` and any AVD from `emulator -list-avds`. Run `adb reverse` again after every emulator boot. Override the base URL with `-e API_BASE_URL <url>`.

To drive either app with agent-device, pin the device on every session, for example `agent-device open dev.astack.notes.mock --device <your-avd> --session verify-android`. `skills/control-mobile/SKILL.md` has the full rules for sessions, launch arguments and boot.

## IDs

Same on both platforms. iOS `accessibilityIdentifier`, Android `testTag` with `testTagsAsResourceId`.

| ID | Control |
|---|---|
| `notes.input` | New note text field |
| `notes.add` | Add button |
| `notes.search` | Search field, filtered through the Rust core |
| `notes.list` | Note list |
| `notes.row.<id>` | One note, `<id>` from the server |
| `notes.empty` | Empty state |
| `notes.error` | Error message after any HTTP failure |
| `notes.retry` | Retry button in the error state |

Seed rows in `default`: 1 `Buy oat milk`, 2 `Book flights to Lisbon`, 3 `Renew passport`. A new note gets the next id, newest first.
