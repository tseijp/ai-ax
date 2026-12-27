import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./gate.wasm', import.meta.url)))
