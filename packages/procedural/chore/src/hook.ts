import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { packs } from './pack.ts'

const NAME = 'ai-ax'

const MARK = 'pnpm-workspace.yaml'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

const CORE = join(ROOT, 'declarative/core/src')

const WORKERS = 'export const DurableObject = function (ctx, env) {\nthis.ctx = ctx\nthis.env = env\n}\nexport const WorkerEntrypoint = DurableObject\nexport const RpcTarget = function () {}\nexport const env = {}\n'

const _wasm = (path: string) => `import { readFileSync } from 'node:fs'\nexport default new WebAssembly.Module(readFileSync(${JSON.stringify(path)}))\n`

const _module = (text: string): any => ({ url: `data:text/javascript,${encodeURIComponent(text)}`, format: 'module', shortCircuit: true })

const _outer = (specifier: string) => (specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0])

const _rootOf = (dir: string): string => (existsSync(join(dir, MARK)) || dirname(dir) === dir ? dir : _rootOf(dirname(dir)))

const _entries = (scope: string, root: string) => new Map(packs(scope, root).filter((pack) => pack.entry).map((pack) => [pack.name, pack.entry]))

export const register = () => {
        const found = existsSync(CORE) ? packs(`@${NAME}`, ROOT) : []
        const entries = new Map(found.filter((pack) => pack.entry).map((pack) => [pack.name, pack.entry]))
        const anchors = [dirname(ROOT), ...found.map((pack) => pack.dir)].filter((dir) => existsSync(join(dir, 'node_modules')))
        const locals = new Map<string, Map<string, string>>()
        const localOf = (specifier: string, parent: string): string => {
                const root = parent.startsWith('file:') ? _rootOf(dirname(fileURLToPath(parent))) : ''
                if (!root || !specifier.startsWith(`@${basename(root)}/`)) return ''
                if (!locals.has(root)) locals.set(root, _entries(`@${basename(root)}`, join(root, 'packages')))
                return locals.get(root)!.get(specifier) ?? ''
        }
        const entryOf = (specifier: string, parent: string): string => {
                const sub = specifier.slice(NAME.length + 1)
                if (entries.has(specifier)) return entries.get(specifier)!
                if (!entries.size || (specifier !== NAME && !specifier.startsWith(`${NAME}/`))) return localOf(specifier, parent)
                if (specifier === NAME) return join(CORE, 'index.tsx')
                return existsSync(join(CORE, `${sub}.ts`)) ? join(CORE, `${sub}.ts`) : (entries.get(`@${NAME}/${sub.replace(/\//g, '-')}`) ?? '')
        }
        const anchorOf = (specifier: string): string => {
                const isBare = /^[@a-z]/i.test(specifier) && !specifier.includes(':')
                return isBare ? (anchors.find((dir) => existsSync(join(dir, 'node_modules', _outer(specifier)))) ?? '') : ''
        }
        registerHooks({
                resolve(specifier, context, nextResolve) {
                        const entry = entryOf(specifier, context.parentURL ?? '')
                        const anchor = entry ? '' : anchorOf(specifier)
                        if (specifier === 'cloudflare:workers') return _module(WORKERS)
                        const next = entry ? nextResolve(pathToFileURL(entry).href, context) : nextResolve(specifier, anchor ? { ...context, parentURL: pathToFileURL(join(anchor, 'index.js')).href } : context)
                        const isBinary = next.url.endsWith('.wasm') && context.conditions.includes('import')
                        return isBinary ? _module(_wasm(fileURLToPath(next.url))) : next
                },
        })
}
