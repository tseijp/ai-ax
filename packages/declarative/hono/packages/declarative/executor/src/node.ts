import { readFileSync } from 'node:fs'

export default new WebAssembly.Module(readFileSync(new URL('./hono.wasm', import.meta.url)))
