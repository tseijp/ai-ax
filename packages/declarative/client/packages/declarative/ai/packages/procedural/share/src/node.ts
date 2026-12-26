import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./compiler.wasm', import.meta.url)))
