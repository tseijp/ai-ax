import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./r2.wasm', import.meta.url)))
