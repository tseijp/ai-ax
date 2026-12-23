import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./core.wasm', import.meta.url)))
