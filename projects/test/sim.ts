import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { Server } from 'ai-ax/server'
import * as product from 'ai-ax/server/db'
import { database } from 'ai-ax/test'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite-async.wasm')))

const known = { '起動の GET の回数は、宣言した上限を超えない': 'schema の page が先頭の chunk の外にある database は、起動で chunk を 1 つ多く読む' }

const { debounceWait, debounceMaxWait } = Server.callbackOptions

const policy = { idle: debounceWait / 1000, max: debounceMaxWait / 1000, evict: debounceWait / 1000 + 10 }

export const { world, sim } = database({ ...product, wasm }, { known, policy })
