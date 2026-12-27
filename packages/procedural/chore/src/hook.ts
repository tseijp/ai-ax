import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gate } from './gate.ts'
import type { Made } from './gate.ts'

const _NAME = 'ai-ax'

const _MARK = 'pnpm-workspace.yaml'

const _ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

const _CORE = join(_ROOT, 'packages/declarative/core/src')

const _WORKERS = 'export const DurableObject = function (ctx, env) {\nthis.ctx = ctx\nthis.env = env\n}\nexport const WorkerEntrypoint = DurableObject\nexport const RpcTarget = function () {}\nexport const env = {}\n'

const _wasm = (path: string) => `import { readFileSync } from 'node:fs'\nexport default new WebAssembly.Module(readFileSync(${JSON.stringify(path)}))\n`

const _module = (text: string): any => ({ url: `data:text/javascript,${encodeURIComponent(text)}`, format: 'module', shortCircuit: true })

const _outer = (specifier: string) => (specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0])

const _rootOf = (dir: string): string => (existsSync(join(dir, _MARK)) || dirname(dir) === dir ? dir : _rootOf(dirname(dir)))

const _found = (root: string, scope: string, main: string) => gate(root, scope, main).parts.filter((it) => !it.isRust && existsSync(join(root, it.entry)))

const _entries = (root: string, found: Made[]) => new Map(found.map((it) => [it.name, join(root, it.entry)]))

const _guard = (found: Made[]) => (specifier: string, parent: string) => {
        const from = found.find((it) => parent.startsWith(`${pathToFileURL(join(_ROOT, it.at)).href}/src/`))
        if (from && !from.deps.includes(specifier)) throw new Error(`${from.name} must not import ${specifier}`)
}

export const register = () => {
        const found = existsSync(_CORE) ? _found(_ROOT, `@${_NAME}`, _NAME) : []
        const entries = _entries(_ROOT, found)
        const guard = _guard(found)
        const anchors = [_ROOT, ...found.map((it) => join(_ROOT, it.at))].filter((dir) => existsSync(join(dir, 'node_modules')))
        const locals = new Map<string, Map<string, string>>()
        const localOf = (specifier: string, parent: string): string => {
                const root = parent.startsWith('file:') ? _rootOf(dirname(fileURLToPath(parent))) : ''
                if (!root || !specifier.startsWith(`@${basename(root)}/`)) return ''
                if (!locals.has(root)) locals.set(root, _entries(root, _found(root, `@${basename(root)}`, '')))
                return locals.get(root)!.get(specifier) ?? ''
        }
        const entryOf = (specifier: string, parent: string): string => {
                const sub = specifier.slice(_NAME.length + 1)
                if (entries.has(specifier)) guard(specifier, parent)
                if (entries.has(specifier)) return entries.get(specifier)!
                if (!entries.size || (specifier !== _NAME && !specifier.startsWith(`${_NAME}/`))) return localOf(specifier, parent)
                if (specifier === _NAME) return join(_CORE, 'index.tsx')
                return existsSync(join(_CORE, `${sub}.ts`)) ? join(_CORE, `${sub}.ts`) : (entries.get(`@${_NAME}/${sub.replace(/\//g, '-')}`) ?? '')
        }
        const anchorOf = (specifier: string): string => {
                const isBare = /^[@a-z]/i.test(specifier) && !specifier.includes(':')
                return isBare ? (anchors.find((dir) => existsSync(join(dir, 'node_modules', _outer(specifier)))) ?? '') : ''
        }
        registerHooks({
                resolve(specifier, context, nextResolve) {
                        const entry = entryOf(specifier, context.parentURL ?? '')
                        const anchor = entry ? '' : anchorOf(specifier)
                        if (specifier === 'cloudflare:workers') return _module(_WORKERS)
                        const next = entry ? nextResolve(pathToFileURL(entry).href, context) : nextResolve(specifier, anchor ? { ...context, parentURL: pathToFileURL(join(anchor, 'index.js')).href } : context)
                        const isBinary = next.url.endsWith('.wasm') && context.conditions.includes('import')
                        return isBinary ? _module(_wasm(fileURLToPath(next.url))) : next
                },
        })
}
