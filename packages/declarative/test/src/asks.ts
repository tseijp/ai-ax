import { PENDING, failed } from '@ai-ax/test-share'
import { unwait, wait } from './clock.ts'
import type { Outcome } from '@ai-ax/test-share'

export interface Input {
        cap: number
        send: (request: any[]) => any
        within: (scope: string, job: () => any) => any
        drop: (scope: string) => void
        parked: () => Promise<string>
}

const _NOTHING: Outcome = { ok: null, error: 'nothing sent' }

export const createAsks = ({ cap, send, within, drop, parked }: Input): Record<string, (...args: any[]) => any> => {
        const _casts = new Map<string, Promise<Outcome>[]>()
        const _settle = (job: () => any): Promise<Outcome> => Promise.resolve().then(job).then((ok) => ({ ok: ok ?? null, error: '' }), failed)
        const _capped = (job: Promise<Outcome>): Promise<Outcome> => {
                let timer: any = null
                const late = new Promise<Outcome>((done) => (timer = wait(cap, () => done({ ok: null, error: PENDING }))))
                return Promise.race([job, late]).finally(() => unwait(timer))
        }
        const _sent = (id: string, request: any[]) => _settle(() => within(id, () => send(request)))
        const _call = (id: string, vm: string, verb: string, payload: any) => _sent(id, ['call', id, vm, verb, payload])
        const _queue = (node: string) => _casts.get(node) ?? _casts.set(node, []).get(node)!
        return {
                boot: (node, id, kind) => _sent(id, ['boot', id, kind, node]).then(() => id),
                kill: (node, id) => (_casts.delete(node), drop(id), _sent(id, ['kill', id]).then(() => id)),
                call: (_, id, vm, verb, payload) => _capped(_call(id, vm, verb, payload)),
                cast: (node, id, vm, verb, payload) => void _queue(node).push(_call(id, vm, verb, payload)),
                settle: (node) => _capped(_queue(node).shift() ?? Promise.resolve(_NOTHING)),
                pause: (ms) => new Promise((done) => wait(ms, () => done(null))),
                async batch(_, id, verb, entries) {
                        const outs: Outcome[] = []
                        for (const [vm, payload] of entries) outs.push(await _capped(_call(id, vm, verb, payload)))
                        return outs
                },
                async park(node) {
                        const cast = (_queue(node).at(-1) ?? Promise.resolve(_NOTHING)).then(() => '')
                        const held = await Promise.race([parked(), cast])
                        return held === node || held === '' ? held : cast
                },
        }
}
