import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./ai.wasm', import.meta.url)))
