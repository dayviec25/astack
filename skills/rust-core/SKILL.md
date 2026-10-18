---
name: rust-core
description: Opt-in shared Rust core for iOS, Android and web through UniFFI and wasm-bindgen. Use when adding or changing a Rust crate shared across platforms, an FFI boundary, XCFramework, cargo-ndk, jniLibs or a WASM build.
---

# Rust core

The default is native Swift and Kotlin. A shared Rust core is opt-in. The `astack:rust-engineer` agent owns it, including the FFI boundary and the shared data shape. Rust code rules live in `skills/rust/SKILL.md`.

## Justify it first

Before creating `core/`, write a few sentences that pass `skills/principles/principles/rust-where-it-pays.md`. Name the measured hot path ("parsing a 40 MB export takes 2.1 s on a Pixel 6a") or the logic that must behave identically on every platform. Put it in the PR body. No justification, no core.

## Set it up

1. Copy `${CLAUDE_PLUGIN_ROOT}/templates/rust-core/` to `core/`. Rename the crate (`app-core`, lib `app_core`) and the module names in `uniffi.toml` together. The build scripts read `LIB` and `MODULE` at the top.
2. `rust-toolchain.toml` pins a toolchain that meets UniFFI's MSRV and lists the iOS, Android and wasm targets. Keep it.
3. UniFFI proc-macros only: `uniffi::setup_scaffolding!()`, `#[uniffi::export]`, `#[derive(uniffi::Record | Enum | Object | Error)]`. No UDL files.
4. `crate-type = ["staticlib", "cdylib", "lib"]` serves iOS, Android and wasm, and host builds. Release is fat LTO, `codegen-units = 1`, stripped. `release-size` uses `opt-level = "z"`. `profiling` keeps line tables so simpleperf and Instruments symbolicate Rust frames.

## Build

| Script | Output | Fast loop |
|---|---|---|
| `build-ios.sh` | `out/ios/`: `AppCoreFFI.xcframework`, generated Swift, a local SwiftPM `Package.swift` | `PROFILE=dev TARGETS=aarch64-apple-ios-sim` |
| `build-android.sh` | `out/android/jniLibs/<abi>/` and generated Kotlin. Needs `cargo-ndk` | `PROFILE=dev ABIS=arm64-v8a` on Apple Silicon |
| `build-wasm.sh` | `out/web/`: ES module plus `.wasm`. Needs `wasm-bindgen-cli` at the crate's exact version, and `wasm-opt` | `PROFILE=dev` |

Bindings are generated from the host debug build, because stripped release libraries lose the UniFFI metadata. Never mix artifacts from two UniFFI minor versions.

Keep full release builds of every slice out of the inner loop. They take minutes.

## Wire it in

- **iOS.** Add `out/ios` as a local package and depend on the `AppCore` product. Call the core from a background context (`@concurrent` or an actor), never per row from a view.
- **Android.** Copy `jniLibs` to `src/main/jniLibs` and the Kotlin to `src/main/kotlin`, or have a `core-android` module's `preBuild` run the script. Add `net.java.dev.jna:jna:<version>@aar`. Add R8 keep rules `-keep class com.sun.jna.** { *; }` and `-keep class <package_name>.** { *; }` using the Kotlin `package_name` from `uniffi.toml`. Without them the release build crashes on the first FFI call. Call from `Dispatchers.Default`.
- **Web.** Load the module in a Web Worker: `import init, { search } from "./app_core.js"; await init();`. Single-threaded wasm only. Threads need COOP/COEP headers and nightly.

## Boundary rules

- Few, coarse calls. Every call serializes its arguments. Pass a batch and return a batch. A per-item call inside a loop erases the gain.
- Long-lived state goes in a `uniffi::Object`. Do not reopen a database per call.
- Bytes cross without a copy as `&[u8]`, Swift `Data` and Kotlin `ByteBuffer`. Not on async functions.
- Keep the core sync unless it does network I/O. Use `#[uniffi::export(async_runtime = "tokio")]` only then, and enable `uniffi = { version = "0.32", features = ["tokio"] }`.
- Errors cross as a `uniffi::Error` enum. Panics become errors only while `panic = "unwind"`. Choose `abort` only for a panic-audited crate.
- The `Record` types are the data shape both apps implement against. Do not hand-write a second model of them in Swift or Kotlin.

## Prove it pays

Measure before and after on a device with a release build per `skills/benchmark/SKILL.md`. Report the binary size per ABI (`ls -l` on the `.a`, `.so` and `.wasm`). If Rust does not beat native on the named path, delete the core.
