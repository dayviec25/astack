# Design red flags

Screen every candidate. A red flag is a reason to revise or reject the shape.

## Shallow module

A large interface hiding little. Callers coordinate several methods for one operation, options expose internal stages, and learning the interface does not spare the caller from learning the implementation. A deep module concentrates capability behind one interface. A deep call chain is the opposite: it scatters understanding across layers.

## Information leakage

Several modules depend on one internal decision, so changing it needs coordinated edits. Wire, storage and framework types on a public API are leakage. Parse external data into domain types behind the interface.

## FFI leaking wire types

The Rust core exports JSON blobs, DTOs, or one function per endpoint across UniFFI or WASM. Swift and Kotlin then re-parse and re-validate. Export coarse calls that take and return domain types. Keep serde and wire shapes inside the core. See `skills/principles/principles/rust-where-it-pays.md`.

## Domain logic in Swift and Kotlin twice

Parsing, validation, search or sync rules written once per platform. They drift, and an agent fixing one never sees the other. Move it to one owner: the shared Rust core when one exists, otherwise the API. Platform code keeps UI and platform glue only.

## Temporal decomposition

Modules split by execution order (load, validate, transform, save) instead of by the knowledge they own. The same representation and invariants repeat across each boundary. Group by ownership.

## Pass-through method

A method that forwards the same arguments to another with the same shape. Remove it, or move the responsibility to the module that can finish the job. Keep a forwarding layer only when it adds policy or adaptation.

## Split ownership

More than one module writes the same state or keeps its own copy. An agent editing one writer cannot see the others. Give each piece of state one owner, per `skills/principles/principles/own-your-state.md`.

## Two ways to do one task

An agent copies whichever way it finds first, so every way keeps gaining callers. Keep one. Move callers and delete the others in the same change.

## Importable internals

If a caller can import internals, an agent will, and they become interface. Make them unreachable so an outside import fails the build: `internal`/`private` in Swift and Kotlin, `pub(crate)` in Rust, package exports in TypeScript.

## Hand-synced list

The same items listed in several places, so adding one means editing every list. Keep one list and derive the rest. If a list cannot be derived, fail the build when they disagree.
