import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./step.wasm', import.meta.url)))
