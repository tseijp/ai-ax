import { HIDDEN, PUBLIC, TRASH, TREE, TRUST } from '@ai-ax/share'
import { createHost, envOf } from '@ai-ax/test-node'
import { FAR } from '@ai-ax/test-sim'
import { checked, tables } from './db.ts'
import type { Given, Kit } from './types.ts'

const _URL = 'http://room/'

const _HOME = new RegExp(`^(?:[^/]+/\\${HIDDEN}|\\${PUBLIC})/([^/]+)`)

const _isReply = (data: any) => new Uint8Array(data.buffer ?? data)[1] === 1

const _BLOWN = 'store is down: wake'

const _LOST = { fetch: () => Promise.reject(new Error('unavailable binding')) }

export const createRoom = ({ ai, Server, room = 'u1', remote }: Given, kit: Kit, within: (id: string, job: () => any) => any) => {
        const _remotes = new Map<string, any>()
        const [_seen, _used] = [new Set<string>(), new Set<string>()]
        const _held: [far: any, data: any][] = []
        let _machines: Record<string, any> = {}
        let _saves: Promise<any>[] = []
        let _id = ''
        let _isWaking = false
        let [_busy, _blows] = [0, 0]
        const _watched = (verb: string) => (key: any, ...rest: any[]) => {
                _busy++
                if (_blows > 0) return Promise.reject(new Error(_BLOWN))
                ;[key?.prefix ?? key ?? ''].flat().forEach((it) => _used.add(it))
                return kit.bucket[verb](key, ...rest)
        }
        const _bucket = Object.fromEntries(['get', 'head', 'list', 'put', 'delete'].map((verb) => [verb, _watched(verb)]))
        const _remoteOf = (key: string) => _remotes.get(key) ?? _remotes.set(key, remote?.({ ...kit, name: key }) ?? _LOST).get(key)
        const _made = (ctx: any) => {
                const _instance = new Server(ctx, envOf({ bucket: _bucket, remote: _remoteOf }))
                const [_tools, _save, _start] = ['machines', 'onSave', 'onStart'].map((name) => _instance[name].bind(_instance))
                _instance.machines = () => (_machines = _tools())
                _instance.onSave = () => _saves[_saves.push(_save()) - 1]
                _instance.onStart = () => _start().finally(() => void (_blows = Math.max(_blows - 1, 0)))
                return _instance
        }
        const _host = createHost({ name: room, make: _made, within: (job: () => any) => within(_id, job) })
        const free = () => {
                _isWaking = false
                _held.splice(0).forEach(([far, data]) => void _host.message(far, data))
        }
        const _request = async (method: string, headers: Record<string, string>, body?: string) => _host.request(new Request(_URL, { method, headers, body }))
        const _awake = async (): Promise<any> => {
                const _said = await (await _request('GET', {})).text()
                if (_said.includes(_BLOWN)) return _awake()
        }
        const _files = async () => {
                const [_sub, _site] = room.split('.')
                const _head = `${_sub}/`
                const { objects: _objects } = await kit.bucket.list()
                const _own = _objects.filter(({ key }: any) => key.startsWith(_head)).map((it: any) => ({ key: it.key.slice(_head.length), site: it.customMetadata.site }))
                const _held = _own.filter(({ site }: any) => site)
                const _sites = _held.map(({ site }: any) => site)
                _sites.forEach((site: string) => _seen.add(site))
                const _homes = _objects.flatMap(({ key }: any) => [_HOME.exec(key) ?? []]).filter(([, site]: string[]) => _seen.has(site) && !_sites.includes(site))
                const _isOwn = (key: string) => key.startsWith(_head) || (key.startsWith(`${PUBLIC}/`) && _seen.has(key.split('/')[1]))
                const _shown = ['form', 'home'].filter((name) => _site && _objects.some(({ key }: any) => key === `${PUBLIC}/${_site}/${name}`))
                const _posted = _objects.map(({ key }: any) => key).filter((key: string) => _shown.includes('home') && key.startsWith(`${PUBLIC}/${_site}/`))
                return { shown: _shown, posted: _posted, strays: [...[..._used].filter((key) => !_isOwn(key)), ..._sites.filter((site: string) => site === FAR)], files: _own.map(({ key }: any) => key).filter((key: string) => key && !key.startsWith(HIDDEN)), own: _site ? (_held.filter(({ site }: any) => site === _site).map(({ key }: any) => key).sort((a: string, b: string) => Number(a.startsWith(`${TRASH}/`)) - Number(b.startsWith(`${TRASH}/`)))[0] ?? '') : null, loose: [...new Set(_homes.map(([home]: string[]) => home))] }
        }
        return {
                host: _host,
                free,
                id: () => _id,
                async boot(id: string) {
                        _id = id
                        _saves = []
                        const _reply = await _host.start()
                        if (_reply.status >= 500) throw new Error((await _reply.text()).split('\n')[0])
                },
                async nap(times: number) {
                        _blows = times
                        _isWaking = true
                        _host.sleep()
                        await _host.start()
                },
                async kill() {
                        _isWaking = true
                        _host.sleep()
                },
                message(far: any, data: any) {
                        _busy++
                        if (_isWaking && _isReply(data)) return void _held.push([far, data])
                        void _host.message(far, data)
                        free()
                },
                async apply({ form, input }: any) {
                        const _reply = await _request('POST', { [TRUST]: await _host.instance().trust() }, JSON.stringify({ name: form, input }))
                        free()
                        const { ok: _ok, error: _error, result: _result }: any = _reply.status < 500 ? await _reply.json() : { error: (await _reply.text()).split('\n')[0] }
                        return _ok ? _result : Promise.reject(new Error(_error))
                },
                async save(fire: (id: string) => void) {
                        await _host.idle()
                        await Promise.allSettled(_saves.splice(0))
                        fire(_id)
                        if (_saves.length === 0) _host.instance().onSave()
                        await Promise.all(_saves.splice(0))
                },
                async dump() {
                        free()
                        await _awake()
                        await _host.idle()
                        await _host.instance().line(() => null)
                        const _treeOf = () => Object.fromEntries(_host.instance().document.getMap(TREE).entries())
                        const _tree = _treeOf()
                        const _found = _machines.db ? await tables(_machines.db) : {}
                        if (_machines.grid) await _machines.grid({ type: 'mend' })
                        return { base: ai.layer().state, tree: _tree, mended: _treeOf(), tables: _found, busy: _busy, ...(await _files()) }
                },
                verify: async () => (_machines.db ? checked(_machines.db) : 'ok'),
        }
}
