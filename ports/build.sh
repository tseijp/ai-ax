#!/bin/bash
cd "$(dirname "$0")/.." || exit 1
names=${*:-$(ls -d ports/*/ | xargs -n 1 basename)}
cargo build -j "${JOBS:-2}" --offline --release --target wasm32-unknown-unknown $(printf -- '-p ai-ax-ports-%s ' $names) || exit 1
for name in $names; do
        to=$(sed -n 's/^to = "\(.*\)"/\1/p' "ports/$name/Cargo.toml")
        mkdir -p "$(dirname "$to")"
        cp "target/wasm32-unknown-unknown/release/ai_ax_ports_${name//-/_}.wasm" "$to.wasm"
        printf "import { readFileSync } from 'node:fs'\n\nexport default new WebAssembly.Module(readFileSync(new URL('./%s.wasm', import.meta.url)))\n" "$(basename "$to")" > "$(dirname "$to")/node.ts"
        grep -q '^web = true' "ports/$name/Cargo.toml" || continue
        printf "const _TEXT = '%s'\n\nexport default new WebAssembly.Module(Uint8Array.from(atob(_TEXT), (it) => it.charCodeAt(0)))\n" "$(base64 -w 0 "$to.wasm")" > "$(dirname "$to")/web.ts"
done
