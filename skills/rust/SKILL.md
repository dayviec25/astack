---
name: rust
description: Rust rules for crates, the mock server and the shared core. Use when reading, writing or reviewing any .rs file or Cargo.toml.
---

# Rust

Apply `skills/principles/principles/shape-the-data.md` first. This file holds only the Rust syntax for it, plus the performance carve-outs. Cross-platform cores also follow `skills/rust-core/SKILL.md`.

| Rule | Do |
|---|---|
| Newtypes | Wrap ids and units: `struct NoteId(i64)`, `struct Millis(u64)`. Two ids of one primitive type never mix. |
| Enums for unions | A state with variants is an `enum` with data on each variant. No `Option` fields that must agree with a `bool`. |
| Exhaustive matches | No `_ =>` arm on your own enums, so a new variant fails to compile at every site. |
| Parse at the boundary | Deserialize external input once with serde into domain types (`#[serde(deny_unknown_fields)]` where the contract is yours). Inside, trust the types. No `serde_json::Value` past the parse. |
| Errors | Libraries return a `thiserror` enum. Binaries may use `anyhow` at the top. `?` everywhere else. |
| No `unwrap` | `unwrap`, `expect` and `panic!` only at startup, where failure means misconfiguration, or with an invariant the type system cannot express. Never in a request path or an FFI export. |
| Borrow first | Take `&str`, `&[T]` and `impl Iterator` in signatures. Clone only where ownership must move, and know why. |
| `unsafe` | Each block gets a `// SAFETY:` comment naming the invariant. Prefer a safe crate. |
| Lints | `cargo clippy --all-targets -- -D warnings` and `cargo fmt` before you report done. |
| Dependencies | Each crate earns its compile time and binary size. Check `cargo tree -d` for duplicate versions. Default features off when you need one feature. |

## Hot paths

Write the clear version first. Change these only where a profile names the spot, per `skills/principles/principles/performance-first.md`.

- Preallocate with `Vec::with_capacity` and `String::with_capacity` when the size is known.
- No allocation per item in a loop. Reuse buffers. Return iterators, not collected `Vec`s, when the caller streams.
- Hold a lock for the shortest span. Never across `.await` or I/O.
- `#[inline]`, `SmallVec`, arena allocators and `unsafe` only with a before and after number.
- Benchmarks use criterion in `benches/` and `hyperfine` for binaries. Report them per `skills/benchmark/SKILL.md`. A bench is a measurement, not a test, and runs in release.
