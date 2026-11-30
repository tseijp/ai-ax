import { branch, decode, keep, resolve } from '@ai-ax/share'
import { OPS } from '@ai-ax/server-db-share'
import { createSqlite } from '@ai-ax/server-db-executor-sqlite'
import { createTree } from '@ai-ax/server-db-executor-tree'
import { isBoot, keyOf, paramsOf, tagOf, textOf, toTrace } from '@ai-ax/server-db-executor-share'
import type { Input, Stat } from '@ai-ax/server-db-share'

export const createExecutor = ({ wasm, store, doc, mirror }: Input) => {
        const _sqlite = createSqlite(wasm, store, mirror)
        const _tree = createTree(doc)
        const _trace: any[][] = []
        let _isOpen = false
        let _isDebug = false
        const _all = (text: string, params: any[], names: Record<string, any>) => _sqlite.all(textOf(text, names), paramsOf(params))
        const _view = async (name: string, text: string, params: any[], head: any[] | null) => {
                const rows = await _sqlite.all(text, params)
                _tree.view(name, head ? [head, ...rows] : rows)
        }
        const _CODES: Record<string, (p4: any, p1: number, p2: number, p5: number) => any> = {
                pull: () => _sqlite.pull(),
                open: async () => {
                        await _sqlite.open()
                        _isOpen = true
                },
                begin: async () => void (await _sqlite.all('begin')),
                commit: async () => void (await _sqlite.all('commit')),
                sql: ([text, params, names]) => _all(text, params, names),
                batch: async (steps: any[][]) => {
                        let out: any = []
                        for (const [text, params, names] of steps) out = await _all(text, params, names)
                        return out
                },
                read: (text, limit, budget, mode) => _sqlite.read(text, limit, budget, mode),
                view: async ([name, text, params, tags, names, head]) => {
                        const found = { name: keyOf(name), text: textOf(text, names), params: paramsOf(params), head: head ? head.flat() : null }
                        await _view(found.name, found.text, found.params, found.head)
                        _tree.keep(found.name, found.text, found.params, tags.map(tagOf), found.head)
                },
                refresh: async () => {
                        for (const [name, text, params, head] of _tree.kept()) await _view(name, text, params, head)
                },
                drop: (tag) => _tree.drop(tagOf(tag)),
                fill: async ([key, text, params, names]) => _tree.fill(JSON.stringify(key), JSON.stringify(await _all(text, params, names))),
                note: async ([key, text, params, names, origin]) => _tree.set(JSON.stringify(key), JSON.stringify(await _all(text, params, names)), origin),
                undo: (origin) => _tree.undo(origin),
                redo: (origin) => _tree.redo(origin),
                forget: () => _tree.forget(),
                push: () => _sqlite.push(),
                merge: () => _sqlite.merge(),
                fetch: () => _sqlite.fetch(),
                mirror: () => _sqlite.mirror(),
                stat: () => _sqlite.stat(),
                unless: () => undefined,
                if: () => undefined,
                jump: () => undefined,
                say: (value) => value,
                fail: (text) => Promise.reject(new Error(text)),
        }
        const _mend = async (error: any) => {
                await _sqlite.settle()
                if (!(await _sqlite.mend())) return Promise.reject(error)
                return { isFault: true, value: undefined }
        }
        const _step = (name: string, args: any, p1: number, p2: number, p5: number) => {
                if (!_isOpen && !isBoot(name)) return Promise.reject(new Error('not open'))
                return Promise.resolve()
                        .then(() => _CODES[name](args, p1, p2, p5))
                        .then((value) => ({ isFault: false, value }), _mend)
        }
        const _each = async (bytes: Uint8Array) => {
                const codes = decode(bytes)
                const regs: any[] = []
                let begin = -1
                for (let pc = 0; pc < codes.length; pc++) {
                        const [op, p1, p2, p3, p4, p5] = codes[pc]
                        const args = resolve(p4, regs)
                        const next = branch(OPS[op], p2, args, regs[0])
                        if (next >= 0) pc = next - 1
                        if (next >= 0) continue
                        const { isFault, value } = await _step(OPS[op], args, p1, p2, p5)
                        if (_isDebug) _trace.push(toTrace(pc, OPS[op], [p1, p2, p3, p4, p5], value))
                        if (isFault) pc = (begin < 0 ? pc : begin) - 1
                        if (isFault) continue
                        if (OPS[op] === 'begin') begin = pc
                        if (OPS[op] === 'commit') begin = -1
                        keep(regs, p3, value)
                }
                return regs[0]
        }
        return {
                run: (bytes: Uint8Array) => _each(bytes).finally(() => _sqlite.settle()),
                stat: (): Stat => _sqlite.stat(),
                echo: () => _tree.echo(),
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
