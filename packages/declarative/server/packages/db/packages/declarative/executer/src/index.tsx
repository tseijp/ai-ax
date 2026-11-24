import { decode } from '@ai-ax/share'
import { OPS } from '@ai-ax/server-db-share'
import { createSqlite } from '@ai-ax/server-db-executer-sqlite'
import { createTree } from '@ai-ax/server-db-executer-tree'
import { isBoot, isEmpty, toTrace } from '@ai-ax/server-db-executer-share'
import type { Input, Stat } from '@ai-ax/server-db-share'

export const createExecuter = ({ wasm, store, doc }: Input) => {
        const _sqlite = createSqlite(wasm, store)
        const _tree = createTree(doc)
        const _trace: any[][] = []
        let _isOpen = false
        let _isDebug = false
        const _view = async (name: string, text: string, params: any[]) => _tree.view(name, await _sqlite.all(text, params))
        const _CODES: Record<string, (p4: any, p1: number, p2: number, p3: number, p5: number) => any> = {
                pull: () => _sqlite.pull(),
                open: async () => {
                        await _sqlite.open()
                        _isOpen = true
                },
                begin: async () => void (await _sqlite.all('begin')),
                commit: async () => void (await _sqlite.all('commit')),
                sql: ([text, params]) => _sqlite.all(text, params),
                read: (text, limit, budget, _, mode) => _sqlite.read(text, limit, budget, mode),
                view: async ([name, text, params, tags]) => {
                        await _view(name, text, params)
                        _tree.keep(name, text, params, tags)
                },
                refresh: async () => {
                        for (const [name, text, params] of _tree.kept()) await _view(name, text, params)
                },
                drop: (tag) => _tree.drop(tag),
                fill: async ([key, text, params]) => _tree.fill(key, JSON.stringify(await _sqlite.all(text, params))),
                set: ([key, value, origin]) => _tree.set(key, value, origin),
                undo: (origin) => _tree.undo(origin),
                redo: (origin) => _tree.redo(origin),
                forget: () => _tree.forget(),
                push: () => _sqlite.push(),
                merge: () => _sqlite.merge(),
                unless: () => undefined,
                fail: (text) => Promise.reject(new Error(text)),
        }
        const _mend = async (error: any) => {
                await _sqlite.settle()
                if (!(await _sqlite.mend())) return Promise.reject(error)
                return { isFault: true, value: undefined }
        }
        const _step = (name: string, [p1, p2, p3, p4, p5]: any[]) => {
                if (!_isOpen && !isBoot(name)) return Promise.reject(new Error('not open'))
                return Promise.resolve()
                        .then(() => _CODES[name](p4, p1, p2, p3, p5))
                        .then((value) => ({ isFault: false, value }), _mend)
        }
        const _each = async (bytes: Uint8Array) => {
                const codes = decode(bytes)
                const reg = { out: undefined as any, acc: undefined as any, begin: -1, isHeld: false }
                for (let pc = 0; pc < codes.length; pc++) {
                        const [op, ...operands] = codes[pc]
                        const { isFault, value } = await _step(OPS[op], operands)
                        if (_isDebug) _trace.push(toTrace(pc, OPS[op], operands, value))
                        if (isFault) pc = (reg.begin < 0 ? pc : reg.begin) - 1
                        if (isFault) continue
                        if (OPS[op] === 'begin') reg.begin = pc
                        if (OPS[op] === 'commit') reg.begin = -1
                        if (OPS[op] === 'unless' && isEmpty(reg.acc)) pc = operands[1] - 1
                        if (value !== undefined) reg.acc = value
                        if (value !== undefined && !reg.isHeld) reg.out = value
                        if (OPS[op] === 'read') reg.isHeld = true
                }
                return reg.out
        }
        return {
                run: (bytes: Uint8Array) => _each(bytes).finally(() => _sqlite.settle()),
                stat: (): Stat => _sqlite.stat(),
                echo: () => _tree.echo(),
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
