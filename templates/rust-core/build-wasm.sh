#!/usr/bin/env bash
# Usage: ./build-wasm.sh           release build, ES module for a Web Worker
#        PROFILE=release-size ./build-wasm.sh
set -euo pipefail
cd "$(dirname "$0")"

LIB=app_core
OUT=${OUT:-out/web}
PROFILE=${PROFILE:-release}
DIR=$([ "$PROFILE" = dev ] && echo debug || echo "$PROFILE")

cargo build --lib --profile "$PROFILE" --target wasm32-unknown-unknown
want=$(grep -A1 '^name = "wasm-bindgen"$' Cargo.lock | sed -n 's/^version = "\(.*\)"$/\1/p')
have=$(wasm-bindgen --version 2>/dev/null | awk '{print $2}' || true)
if [ "$have" != "$want" ]; then
  echo "wasm-bindgen CLI $have does not match crate $want: cargo install wasm-bindgen-cli --version $want" >&2
  exit 1
fi

rm -rf "$OUT"
wasm-bindgen --target web --out-dir "$OUT" "target/wasm32-unknown-unknown/$DIR/$LIB.wasm"
if command -v wasm-opt >/dev/null; then
  wasm-opt -O3 "$OUT/${LIB}_bg.wasm" -o "$OUT/${LIB}_bg.wasm"
else
  echo "wasm-opt missing, size not optimized: brew install binaryen" >&2
fi
ls -l "$OUT/${LIB}_bg.wasm"
