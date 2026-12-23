import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./form.wasm', import.meta.url)))
