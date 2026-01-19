#!/bin/bash
set -e

echo "Building Monte Carlo WASM module..."

# Build the WASM binary
cargo build --target wasm32-unknown-unknown --release

# Generate JS bindings
wasm-bindgen \
  --target web \
  --out-dir pkg \
  target/wasm32-unknown-unknown/release/monte_carlo_wasm.wasm

echo "Build complete! WASM module available in pkg/"
echo "Generated files:"
ls -lh pkg/
