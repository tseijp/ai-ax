import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./slide.wasm', import.meta.url)))
