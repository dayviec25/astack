# performance-first

Performance is a feature with a budget. Set the budget before you build, keep the main thread free, and trust only numbers you can explain.

**Why.** Slow is a bug users feel on every launch and scroll. A run that went wrong still prints a plausible number. Errors, cached work, code that never ran and noise all look fine until someone asks why the number is not twice as good.

## Budgets

Defaults per surface. A project overrides them in its own CLAUDE.md.

| Surface | Budget |
|---|---|
| iOS cold start | first frame within 400 ms, first DB-backed content within 1 s, on a physical device |
| Android cold start | TTID within 500 ms, `reportFullyDrawn` within 1 s, median of 5 runs |
| Scrolling and animation | every frame within 16.7 ms at 60 Hz and 8.3 ms at 120 Hz, under 1% janky frames on the main list |
| Main thread | no I/O, DB query, JSON parse or image decode on it |
| Memory | flat across three repeats of the main flow, with no leaked screens |
| App size | any growth over 10% names its cause, Rust core included |
| API | p95 within 200 ms on the real backend, one request per screen load, no N+1 |
| Web | LCP within 2.5 s, INP within 200 ms, CLS under 0.1, WASM size reported |
| Rust FFI | one coarse call per user action, never one per item |

## How to apply

- A feature plan names the budgets it touches before code exists.
- Choose structures for the dominant access path. Index the query, page the list, use lazy containers.
- Cut needless work. No allocation in hot loops, no copies of large values, no needless re-renders or recompositions, no chatty FFI.
- Optimize only from a profile. Name the limiter, such as a core, a lock, the disk, the network or the main thread. A guess from reading code is not a limiter.
- Keep the run count, the spread and the limiter with every number.
- Measure release builds only. The procedure, tools and regression threshold live in `skills/benchmark/SKILL.md`. Platform tuning lives in `skills/swift/SKILL.md`, `skills/android/SKILL.md` and `skills/rust/SKILL.md`.

## Skipped when

A perf claim has no run count, spread or named limiter. An optimization has no measured before and after. A number came from a debug build. A simulator launch time is reported as a real one.
