import { createState } from './state'
import { createSync } from './sync'
import { z } from 'zod'
import { createTools } from './tools'
import type { ActionDef, Ai, Config, Side } from '../types'
export const side: Side = typeof window === 'undefined' ? 'server' : 'client'
const FILE = 'path の file を開き、その中身を tree に載せて編集表示にする。空文字で file を保存して閉じ、mode / folder の一覧表示へ戻す'
export function x<P extends object>(params: P, config?: Config): Ai<P>
export function x<P extends object = {}>(params?: Partial<P>, config?: Config): Ai<P>
export function x(params: any = {}, config: Config = {}): any {
        const actions = new Map<string, ActionDef>()
        const overrides = new Map<string, (...args: any[]) => any>()
        const abstracts = new Set<string>()
        const sync = createSync(side, actions)
        const state = createState(config, sync.data)
        const tools = createTools(actions, overrides, () => ai)
        const dump = async () => {
                const out: Record<string, any> = {}
                sync.data().forEach((v, k) => (out[k] = v))
                return out
        }
        const target: any = {
                config,
                side,
                actions,
                action: tools.define('both'),
                client: tools.define('client'),
                server: tools.define('server'),
                describe: tools.describe,
                abstract: (name: string) => (abstracts.add(name), ai),
                override: (name: string, fn: (...args: any[]) => any) => (overrides.set(name, fn), ai),
                data: sync.data,
                open: (doc?: any, wrap?: any) => (sync.open(doc, wrap), ai),
                call: sync.call,
                rows: state.rows,
                scan: (head: string) => {
                        const out: any[] = []
                        sync.data().forEach((v, k) => k.startsWith(head) && out.push(v))
                        return out
                },
                wipe: (head: string) => {
                        const keys: string[] = []
                        sync.data().forEach((_, k) => k.startsWith(head) && keys.push(k))
                        keys.forEach((k) => sync.data().delete(k))
                },
                tx: (fn: () => void, origin?: any) => sync.data().doc!.transact(fn, origin),
                history: state.history,
                snapshot: state.snapshot,
                restore: state.restore,
        }
        actions.set('get_tree', { name: 'get_tree', description: config.tree ?? 'Dump every key/value of the shared tree to observe the current state before acting', side: 'both', run: tools.chain('get_tree', dump) })
        if (config.save) actions.set('set_file', { name: 'set_file', description: FILE, side: 'server', input: { path: z.string().describe('file の full path。空文字で閉じる'), mode: z.string().optional().describe('閉じた後の表示 mode'), folder: z.string().optional().describe('閉じた後に表示する directory') }, run: tools.chain('set_file', tools.missing('set_file')) })
        const ai: any = new Proxy(target, {
                get(t, k) {
                        if (typeof k !== 'string' || k in t) return t[k]
                        if (actions.has(k)) return (input?: any) => sync.call(k, input)
                        if (abstracts.has(k)) return tools.chain(k, tools.missing(k))
                        if (k === 'then' || k === 'toJSON') return undefined
                        return sync.data().get(k) ?? (params as any)[k]
                },
                set(t, k, v) {
                        if (typeof k !== 'string' || k in t) return ((t[k] = v), true)
                        return (sync.data().set(k, v), true)
                },
                deleteProperty(t, k) {
                        if (typeof k !== 'string' || k in t) return true
                        return (sync.data().delete(k), true)
                },
        })
        return ai
}
