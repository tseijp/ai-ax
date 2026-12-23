import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./excel.wasm', import.meta.url)))
