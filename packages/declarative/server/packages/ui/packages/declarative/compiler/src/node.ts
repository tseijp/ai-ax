import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./ui.wasm', import.meta.url)))
