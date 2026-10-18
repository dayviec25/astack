#!/usr/bin/env bash
# Usage: ./build-ios.sh            release, device + simulator slices
#        PROFILE=dev TARGETS=aarch64-apple-ios-sim ./build-ios.sh   fast simulator loop
set -euo pipefail
cd "$(dirname "$0")"

LIB=notes_core
MODULE=NotesCore
OUT=${OUT:-out/ios}
PROFILE=${PROFILE:-release}
TARGETS=(${TARGETS:-aarch64-apple-ios aarch64-apple-ios-sim})
DIR=$([ "$PROFILE" = dev ] && echo debug || echo "$PROFILE")

for target in "${TARGETS[@]}"; do
  cargo build --lib --profile "$PROFILE" --target "$target"
done

rm -rf "$OUT"
mkdir -p "$OUT/headers" "$OUT/Sources/$MODULE"
# Stripped release libraries lose the UniFFI metadata, so bindings come from the host debug build.
cargo build --lib
host_lib=target/debug/lib$LIB.dylib
[ -f "$host_lib" ] || host_lib=target/debug/lib$LIB.so
cargo run -q --features bindgen --bin uniffi-bindgen -- generate "$host_lib" --language swift --out-dir "$OUT/Sources/$MODULE"
mv "$OUT/Sources/$MODULE/"*.h "$OUT/headers/"
mv "$OUT/Sources/$MODULE/"*.modulemap "$OUT/headers/module.modulemap"

slices=()
for target in "${TARGETS[@]}"; do
  slices+=(-library "target/$target/$DIR/lib$LIB.a" -headers "$OUT/headers")
done
xcodebuild -create-xcframework "${slices[@]}" -output "$OUT/${MODULE}FFI.xcframework"

cat > "$OUT/Package.swift" <<SWIFT
// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "$MODULE",
    platforms: [.iOS(.v17)],
    products: [.library(name: "$MODULE", targets: ["$MODULE"])],
    targets: [
        .binaryTarget(name: "${MODULE}FFI", path: "${MODULE}FFI.xcframework"),
        .target(name: "$MODULE", dependencies: ["${MODULE}FFI"]),
    ]
)
SWIFT
ls -l "target/${TARGETS[0]}/$DIR/lib$LIB.a"
echo "SwiftPM package: $OUT"
