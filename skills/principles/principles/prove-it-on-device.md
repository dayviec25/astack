# prove-it-on-device

Verify the real artifact by using it the way a user does. For an app, that means driving it on a simulator or emulator against astack-mock and keeping the evidence. A build, a typecheck or a lint run is not proof.

**Why.** Unverified work has unknown correctness. Proxies such as file times, cached screenshots and self-reports feel cheaper than looking, and acting on a wrong inference costs far more than checking.

## How to apply

- Reproduce first. Capture the failing state before you change code. Run the same check after the change to show the fix.
- Check the real thing: the running screen, the mock's request journal, the actual DB row, the process itself.
- Work in small units. Each unit ends green before the next starts, even when a script made the edits.
- Script the check when you can, so a reviewer reruns it instead of trusting you, per [build-the-lever](build-the-lever.md).
- When a check fails, suspect the observation before the system. Common causes are a stale snapshot ref, the wrong scenario, the wrong build, a missing `adb reverse`, or old simulator data.
- The author never signs off. The verifier and the verdict rule live in `skills/astack-mode/SKILL.md`.

## Surfaces

| Surface | Proof |
|---|---|
| iOS, Android | agent-device against astack-mock, per `skills/control-mobile/SKILL.md` |
| API, mock contract | `curl` against astack-mock or the real backend, per `skills/astack-mock/SKILL.md` |
| Web | browser tools on the running page |
| Rust core | through the app that calls it, or a CLI binary over real input |
| CLI | run it with real arguments and read the output |

Tests: `skills/no-tests/SKILL.md`.

## Skipped when

"Done" rests on a build, typecheck, lint, passing suite or self-report. A fix has no captured before-repro. The evidence comes from a different surface than the change.
