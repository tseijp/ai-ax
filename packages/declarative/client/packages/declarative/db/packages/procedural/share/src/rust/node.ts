import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./db.wasm', import.meta.url)))
