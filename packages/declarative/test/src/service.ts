import { install, keep } from '@ai-ax/test-node'
import { FAR } from '@ai-ax/test-sim'
import { createClient } from './client.ts'
import { formsOf } from './form.ts'
import { createRoom } from './room.ts'
import { test } from './world.ts'
import type { Given } from './types.ts'

const _SERVER = 'server1'

const _CLIENT = 'client1'

const _SELF = 'self'

const _ROOTS = 8

const _DAY = 86400000

const _NEXT = ['u2/far', `u2/.ax/${FAR}/0`, `.pub/${FAR}/home`, `.pub/${FAR}/form`]

const _TODAY = Date.now()

const _BARE = (q: any) => [q.db({ type: 'meta', key: 'init', value: '1' }), q.db({ type: 'forget' }), q.db({ type: 'save' })]

const _day = (shift: number, time = '') => `${new Date(_TODAY + shift * _DAY).toISOString().slice(0, 10)}${time && `T${time}`}`

type Say = (form: string, input?: any) => Promise<any>

interface Kit {
        say: Say
        day: typeof _day
        labeled: (page: string, col: string, mark?: string) => Promise<string[]>
        rowed: (page: string, cols: string[], mark?: string) => Promise<void>
}

const _read = (out: any) => (typeof out === 'string' ? JSON.parse(out) : out)

export const service = (given: Given) => {
        const world = test(given.world, formsOf(given.ai))
        const sim = ({ seed = 0, ...options }: { title?: string; seed?: number } = {}) => {
                const _name = seed % _ROOTS === _ROOTS - 1 ? given.room?.split('.')[0] : given.room
                const _nodes = new Map<string, any>()
                const _kitOf = (name: string) => ({ name, bucket: _t.bucket('r2'), now: _t.now, hash: _t.hash, pause: _t.pause })
                const _BOOT: Record<string, (id: string, name: string) => Promise<any>> = {
                        server: (id) => _file.then(() => _room.boot(id)).then(() => _room),
                        client: (id, name) => createClient(given, _kitOf(name), _room, (job) => _t.within(id, job)),
                }
                const _VERBS: Record<string, (node: any, payload: any) => Promise<any>> = {
                        apply: (node, payload) => node.apply(payload),
                        dump: (node) => node.dump(),
                        verify: (node) => node.verify(),
                        part: (node) => node.kill(),
                        join: (node) => node.join(),
                        nap: (node, times) => node.nap(times),
                        save: () => _room.save(_t.fire),
                }
                const _guest = (said: any) => {
                        const _sheet = given.guest?.(_t.bucket('r2'))
                        return said ? _sheet?.send(new Response(JSON.stringify(said)).body) : _sheet?.read().then((found) => found?.shown ?? null)
                }
                const _send = async ([verb, id, kind, ...rest]: any[]) => {
                        if (verb === 'guest') return _guest(id)
                        if (verb === 'boot') return void _nodes.set(id, await _BOOT[kind](id, rest[0]))
                        if (verb === 'kill') return _nodes.get(id)?.kill()
                        return _nodes.has(id) ? _VERBS[kind](_nodes.get(id), rest[0]) : Promise.reject(new Error('not booted'))
                }
                const _t = world.start({ send: _send, ...options })
                const _room = createRoom({ ...given, room: _name }, _kitOf(_SERVER), _t.within)
                const [_sub, _site] = (_name ?? '').split('.')
                const _near = Promise.all(_NEXT.map((key) => _t.bucket('r2').put(key, 'u2', { customMetadata: { kind: _SELF, site: FAR } })))
                const _file = _near.then(() => _site && _t.bucket('r2').put(`${_sub}/${_SELF}`, '', { customMetadata: { kind: _SELF, site: _site } }))
                install()
                _t.tame()
                return _t
        }
        return {
                sim,
                world,
                async init(name: string, build: (kit: Kit) => Promise<any>) {
                        given.ai.prepare('bare', '', _BARE)
                        const _t = sim({ title: name })
                        const [_server, _client] = [_t.node(_SERVER, 'server'), _t.node(_CLIENT, 'client')]
                        const _say: Say = async (form, input = {}) => {
                                const _out = await _client.feed({ form, input })
                                _t.check('expect', _out.error === '', `${form} が成功する`, _out)
                                if (_out.error) throw new Error(`${name} ${form}: ${_out.error}`)
                                return _out.ok
                        }
                        const _labeled = async (page: string, col: string, mark = 'subheading') => {
                                const _tree: [string, any][] = Object.entries(_read(await _say('get_tree', { head: `pages/${page}/sections/` })))
                                const [, , , _sid, , _eid] = _tree.find(([, item]) => item.kind === 'field' && item.col === col)![0].split('/')
                                const { id: _id } = _read(await _say('add_item', { page, kind: 'text', text: col, container: _sid }))
                                const _gid = _read(await _say('wrap_item', { page, id: `${_sid}:${_id}`, target: `${_sid}:${_eid}`, side: 'top' })).key.split(':')[1]
                                await _say('patch_item', { page, id: `${_sid}:${_gid}:${_id}`, patch: { marks: [[0, col.length, 'heading', mark]] } })
                                await _say('place_item', { page, id: `${_sid}:${_gid}`, start: 0, span: 12, items: [{ id: _eid, span: 12 }] })
                                return [_sid, _gid]
                        }
                        const _rowed = async (page: string, cols: string[], mark?: string) => {
                                const _at: string[][] = []
                                for (const col of cols) _at.push(await _labeled(page, col, mark))
                                for (const [sid, gid] of _at.slice(1)) await _say('move_item', { page, id: `${sid}:${gid}`, container: _at[0][0] })
                                for (const [index, [, gid]] of _at.entries()) await _say('place_item', { page, id: `${_at[0][0]}:${gid}`, start: (index * 12) / cols.length, span: 12 / cols.length })
                        }
                        await _server.boot()
                        await _client.boot()
                        await _say('seed')
                        await build({ say: _say, day: _day, labeled: _labeled, rowed: _rowed })
                        await _say('bare')
                        const _kept = await _t.bucket('r2').get(_t.store('r2').keys().find((key: string) => key.endsWith('/0')) ?? '')
                        const _before = await _server.dump()
                        await _server.kill()
                        await _server.boot()
                        _t.check('expect', JSON.stringify((await _server.dump()).tables) === JSON.stringify(_before.tables), 'reopen しても保存した内容と一致する', _before.tables)
                        await _server.audit()
                        const _report = await _t.done()
                        if (_kept && given.to && _report.fails.length === 0) keep(new URL(name, given.to).href, new Uint8Array(await _kept.arrayBuffer()), _before.tables)
                        return _report
                },
        }
}
