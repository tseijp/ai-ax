import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { packs } from './pack.ts'

const NAME = 'ai-ax'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

const CORE = join(ROOT, 'declarative/core/src')

const WORKERS = 'export const DurableObject = function (ctx, env) {\nthis.ctx = ctx\nthis.env = env\n}\nexport const WorkerEntrypoint = DurableObject\nexport const RpcTarget = function () {}\nexport const env = {}\n'

const _wasm = (path: string) => `import { readFileSync } from 'node:fs'\nexport default new WebAssembly.Module(readFileSync(${JSON.stringify(path)}))\n`

const _module = (text: string): any => ({ url: `data:text/javascript,${encodeURIComponent(text)}`, format: 'module', shortCircuit: true })

const _outer = (specifier: string) => (specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0])

export const register = () => {
        const found = existsSync(CORE) ? packs(`@${NAME}`, ROOT) : []
        const entries = new Map(found.filter((pack) => pack.entry).map((pack) => [pack.name, pack.entry]))
        const anchors = found.map((pack) => pack.dir).filter((dir) => existsSync(join(dir, 'node_modules')))
        const entryOf = (specifier: string): string => {
                const sub = specifier.slice(NAME.length + 1)
                if (entries.has(specifier)) return entries.get(specifier)!
                if (!entries.size || (specifier !== NAME && !specifier.startsWith(`${NAME}/`))) return ''
                if (specifier === NAME) return join(CORE, 'index.tsx')
                return existsSync(join(CORE, `${sub}.ts`)) ? join(CORE, `${sub}.ts`) : (entries.get(`@${NAME}/${sub.replace(/\//g, '-')}`) ?? '')
        }
        const anchorOf = (specifier: string): string => {
                const isBare = /^[@a-z]/i.test(specifier) && !specifier.includes(':')
                return isBare ? (anchors.find((dir) => existsSync(join(dir, 'node_modules', _outer(specifier)))) ?? '') : ''
        }
        registerHooks({
                resolve(specifier, context, nextResolve) {
                        const entry = entryOf(specifier)
                        const anchor = entry ? '' : anchorOf(specifier)
                        if (specifier === 'cloudflare:workers') return _module(WORKERS)
                        const found = entry ? nextResolve(pathToFileURL(entry).href, context) : nextResolve(specifier, anchor ? { ...context, parentURL: pathToFileURL(join(anchor, 'index.js')).href } : context)
                        return found.url.endsWith('.wasm') ? _module(_wasm(fileURLToPath(found.url))) : found
                },
        })
}
