# fix-root-causes

Trace every problem to its root cause and fix it there. Do not patch the symptom.

**Why.** Symptom fixes pile up. Each one makes the system harder to reason about, and the real bug stays. A root-cause fix costs more up front and less in total.

## How to apply

- Reproduce first, per [prove-it-on-device](prove-it-on-device.md).
- Ask "why" until you reach the cause.
- Do not add a guard to silence a crash. A null check, a catch-all, a default value or a retry at the crash site is a symptom fix.
- If a workaround needs a paragraph of comment to justify it, the code is wrong. Fix the code.
- Fix the pattern, not the instance. Grep for the same shape across both platforms and the Rust core, and fix every hit.
- Instrument instead of guessing. Read the actual error, the device log, and the mock's request journal.

## After two failed fixes

When two fixes that share a premise have failed the same check, stop.

1. Write the premise down in one sentence.
2. Test it with a rerunnable script before a third fix.
3. If the premise is false, look elsewhere and keep the script as evidence.
4. If it holds, remove the cause instead of compensating for it.

## Restart and "works on my machine" bugs

Suspect stale state before code. If clearing state restores behavior, the fix is state validation or a migration, not "clear the state".

- App container data, UserDefaults and SharedPreferences.
- Keychain items, which survive an iOS uninstall.
- Simulator or emulator state from an earlier run.
- DerivedData, Gradle build caches, and a stale xcframework or `.so` from an old Rust build.
- A mock scenario left over from the last run.

## Skipped when

A guard silences the symptom at the crash site. A third fix assumes the same premise as the first two. One instance is fixed while a grep shows more. A bug is fixed on one platform while the other shares the same path.
