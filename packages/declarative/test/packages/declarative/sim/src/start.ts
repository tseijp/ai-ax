import { baseOf, createClock, hashOf, pause } from './clock.ts'
import { createNote } from './note.ts'
import { createStore } from './store.ts'
import type { Outcome, Region } from '@ai-ax/test-sim-play'

export interface Input {
        send: (request: any[]) => any
        title?: string
}

export interface World {
        rules: Record<string, string>
        known: Record<string, string>
        skip: string[]
}

const _failed = (error: any): Outcome => ({ ok: null, error: String(error?.message ?? error) || 'error' })

export const start = (world: World, { send, title = '' }: Input) => {
        const _clock = createClock()
        const _note = createNote(title, world.known)
        const _stores = new Map<string, ReturnType<typeof createStore>>()
        let _count = 0
        const store = (name: string) => _stores.get(name) ?? _stores.set(name, createStore(_clock.now)).get(name)!
        const _sent = (id: string, request: any[]): Promise<Outcome> => Promise.resolve().then(() => _clock.within(id, () => send(request))).then((ok) => ({ ok: ok ?? null, error: '' }), _failed)
        return {
                node(name: string, kind: string) {
                        const _queue: Promise<Outcome>[] = []
                        let _id = ''
                        const _verb = (verb: string, payload: any = null) => _sent(_id, ['call', _id, verb, payload])
                        const _feed = ({ form, input }: any): Promise<Outcome> => _note.used(name, form, input, _verb('apply', { form, input }))
                        return {
                                name,
                                kind,
                                feed: _feed,
                                ask: _feed,
                                send: (payload: any) => void _queue.push(_feed(payload)),
                                recv: () => _queue.shift() ?? Promise.resolve(_failed('nothing sent')),
                                dump: () => _verb('dump').then((out) => out.ok ?? Promise.reject(new Error(`${name} dump: ${out.error}\n${_note.last()}`))),
                                async boot() {
                                        _id = `${name}#${++_count}`
                                        _note.told(`${name} boot`)
                                        return _sent(_id, ['boot', _id, kind, name])
                                },
                                async kill() {
                                        _note.told(`${name} kill`)
                                        _clock.drop(_id)
                                        return _sent(_id, ['kill', _id])
                                },
                                part: () => (_note.told(`${name} part`), _verb('part')),
                                join: () => (_note.told(`${name} join`), _verb('join')),
                                flush: () => (_note.told(`${name} flush`), _verb('save')),
                                async audit() {
                                        const _out = await _verb('verify')
                                        _note.check('intact', !_out.error, undefined, _out.error)
                                },
                        }
                },
                store,
                pause: (ms: number) => pause(ms),
                hash: hashOf,
                now: _clock.now,
                tame: _clock.tame,
                within: _clock.within,
                fire: _clock.fire,
                note: _note.told,
                bucket: (name: string, _id = '') => store(name).bucket,
                check: (axis: string, isKept: boolean, note?: string, seen?: any) => _note.check(axis, isKept, note, seen),
                async tick(seconds: number) {
                        _note.told(`tick ${seconds}`)
                        _clock.tick(seconds).filter((scope) => baseOf(scope) !== '').forEach(_clock.fire)
                        await pause(0)
                },
                done: async (region: Region | null = null) => _note.report(region),
        }
}

export type Sim = ReturnType<typeof start>
