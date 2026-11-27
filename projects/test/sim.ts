import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { Server } from 'ai-ax/server'
import * as product from 'ai-ax/server/db'
import { database } from 'ai-ax/test'

const wasm = new WebAssembly.Module(readFileSync(createRequire(import.meta.url).resolve('wa-sqlite/dist/wa-sqlite-async.wasm')))

const known = { '起動の GET は宣言した上限以下': 'schema の page が先頭 chunk の外にある database は起動で chunk を 1 つ余分に読む' }

const { debounceWait, debounceMaxWait } = Server.callbackOptions

const policy = { idle: debounceWait / 1000, max: debounceMaxWait / 1000, evict: debounceWait / 1000 + 10 }

export const { world, sim } = database({ ...product, wasm }, { known, policy })
