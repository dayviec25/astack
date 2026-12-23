---
name: benchmark
description: Vet a performance number before you report or act on it. Use when you run a benchmark, measure cold start, frames, memory, binary size or latency, or claim a speedup or regression on device, web, Rust or a server.
---

# Benchmark

Use this whenever you produce a performance number: a PR's before and after, a regression claim, a hillclimb harness, or a choice between libraries or configs. `skills/principles/principles/performance-first.md` says why. Answer each question with evidence from a run, not a guess about the code.

For a quick ballpark the user asked for, one run is enough. Still check questions 4 and 7, and say it is one run. A choice between options is never a ballpark.

## Before you run anything

- Write the claim you expect to ship, with its unit and dataset: "cold start is 18% faster at the median on Pixel_4a, scenario `large-feed`". The questions test that sentence.
- Write the decision this number feeds and the result that would change it. Name the noise floor, the run-to-run spread you expect. Stop when the spread is larger than the effect, and report no measurable difference.
- Read the measurement script. Note what it times, counts and ignores.
- Check machine load with `uptime` and the core count with `sysctl -n hw.ncpu` or `nproc`. If something heavy is running and you cannot stop it, interleave the sides and say so.
- Build release only: Xcode Release configuration, Android `release` or `benchmark` build type with R8, `cargo build --release`, a production web bundle. A debug number is never reported.
- Pin the backend. Run against `skills/astack-mock/SKILL.md` with a fixed scenario and `--now`, so the network and data do not vary.

## The questions

1. **Why not double?** Name the limiter. Profile in a run you do not report, because profilers slow the work. Map the hot spot to source. If a change did not move the number, the limiter explains why.
2. **Was it tuned?** Run every side the way production runs it: release build, production flags, warm or cold caches as users see them, the same data and versions. A limiter that is a setting (debug build, missing index, commit per row, no Baseline Profile) means that side is untuned. Tune it and measure again before you pick a winner.
3. **Did it break limits?** Do the arithmetic against disk, network, cores and frame budget. Removing a piece that takes 10% of the run can make it at most about 11% faster. A result past a limit measured something else.
4. **Did it error?** Count failures and non-success responses, and check outputs are correct. The mock's `GET /__mock/requests` shows every call and its status.
5. **Does it reproduce?** At least 5 runs per side, alternated A, B, A, B. Report the median and range. A gap smaller than the run-to-run spread is no measurable difference.
6. **Does it matter?** Next to any micro result, measure the path a user waits on, with realistic data. Report the micro result as a share of the whole.
7. **Did it even happen?** Confirm the work ran inside the timed region: the screen rendered the rows, the request reached the server, the result was used.

## Tools per surface

Confirm exact flags with `agent-device help` and each tool's `--help` before you run them. Keep raw traces on disk and report paths, never trace contents.

| Surface | First pass | Deeper |
|---|---|---|
| iOS | `agent-device perf metrics`, `perf frames`, `perf memory sample` | `xcrun xctrace record --template "App Launch"` or `"Time Profiler"`, then `xctrace export --toc` to find tables. `OSSignposter` intervals give named spans |
| Android | `adb shell am start -W -S -n <pkg>/<activity>` for `TotalTime`, `agent-device perf frames`, `perf memory sample` | Perfetto trace queried with `trace_processor_shell`, simpleperf for native and Rust frames, `androidx.tracing` sections for named spans |
| Rust | criterion in `benches/` (`cargo bench`) | `hyperfine` for binaries, `cargo bloat --release --crates` for size |
| Web and wasm | Production build with the browser's performance panel | `ls -l` on the `.wasm` before and after `wasm-opt` |
| Size | `ls -l` on the `.ipa`, `.aab`, `.a`, `.so`, `.wasm` | `cargo bloat`, Xcode size report, APK Analyzer |

Simulator CPU numbers reflect the Mac. Use them for A against B on the same host only. Name the device or simulator in every number.

## Gate

Store each accepted baseline in `.astack/perf/<platform>-<scenario>.json` with device, build, run count, median and range. Compare the next run on the same device. A regression over 10% on cold start, frame time or memory gets a CPU profile, and the report names its top frames from the profiler's compact report.

## Report

- Lead with the verdict: faster, slower, no measurable difference, or inconclusive.
- Give the number with its unit, run count, range, device and limiter. Example: "cold start 412 ms to 338 ms, median of 7 runs per side, range 331 to 349 ms after, Pixel_4a release, bound by first-frame layout".
- Call it inconclusive when you cannot name the limiter, a side ran untuned, or you could not check questions 4 and 7. Name the gap.
- A PR body carries one primary number per `skills/astack-mode/references/pr-body.md`. Runs, ranges and profiles go in the evidence folder.
