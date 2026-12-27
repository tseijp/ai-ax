import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./pass.wasm', import.meta.url)))
