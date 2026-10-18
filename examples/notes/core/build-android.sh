#!/usr/bin/env bash
# Usage: ./build-android.sh        release, arm64-v8a + x86_64
#        PROFILE=dev ABIS=arm64-v8a ./build-android.sh   fast emulator loop on Apple Silicon
set -euo pipefail
cd "$(dirname "$0")"

LIB=notes_core
OUT=${OUT:-out/android}
PROFILE=${PROFILE:-release}
ABIS=(${ABIS:-arm64-v8a x86_64})
MIN_SDK=${MIN_SDK:-26}

command -v cargo-ndk >/dev/null || { echo "cargo-ndk missing: cargo install cargo-ndk" >&2; exit 1; }

abi_flags=()
for abi in "${ABIS[@]}"; do abi_flags+=(-t "$abi"); done
rm -rf "$OUT"
cargo ndk "${abi_flags[@]}" -P "$MIN_SDK" -o "$OUT/jniLibs" build --lib --profile "$PROFILE"

# Stripped release libraries lose the UniFFI metadata, so bindings come from the host debug build.
cargo build --lib
host_lib=target/debug/lib$LIB.dylib
[ -f "$host_lib" ] || host_lib=target/debug/lib$LIB.so
cargo run -q --features bindgen --bin uniffi-bindgen -- generate "$host_lib" --language kotlin --out-dir "$OUT/kotlin"

ls -l "$OUT"/jniLibs/*/lib$LIB.so
echo "Copy $OUT/jniLibs to src/main/jniLibs and $OUT/kotlin to src/main/kotlin."
echo "Add net.java.dev.jna:jna:<version>@aar and R8 keep rules for com.sun.jna.** and uniffi.**."
