import { HIDDEN, TREE, TRUST } from '@ai-ax/share'
import { createHost, envOf } from '@ai-ax/test-node'
import { checked, tables } from './db.ts'
import type { Given, Kit } from './types.ts'

const _URL = 'http://room/'

const _isReply = (data: any) => new Uint8Array(data.buffer ?? data)[1] === 1

const _LOST = { fetch: () => Promise.reject(new Error('unavailable binding')) }

export const createRoom = ({ Server, room = 'u1', remote }: Given, kit: Kit, within: (id: string, job: () => any) => any) => {
        const _remotes = new Map<string, any>()
        const _held: [far: any, data: any][] = []
        let _devices: Record<string, any> = {}
        let _saves: Promise<any>[] = []
        let _id = ''
        let _isWaking = false
        const _remoteOf = (key: string) => _remotes.get(key) ?? _remotes.set(key, remote?.({ ...kit, name: key }) ?? _LOST).get(key)
        const _made = (ctx: any) => {
                const _instance = new Server(ctx, envOf({ bucket: kit.bucket, remote: _remoteOf }))
                const [_tools, _save] = [_instance.devices.bind(_instance), _instance.onSave.bind(_instance)]
                _instance.devices = () => (_devices = _tools())
                _instance.onSave = () => _saves[_saves.push(_save()) - 1]
                return _instance
        }
        const _host = createHost({ name: room, make: _made, within: (job: () => any) => within(_id, job) })
        const free = () => {
                _isWaking = false
                _held.splice(0).forEach(([far, data]) => void _host.message(far, data))
        }
        const _request = async (method: string, headers: Record<string, string>, body?: string) => _host.request(new Request(_URL, { method, headers, body }))
        const _files = async () => {
                const _head = `${room.split('.')[0]}/`
                const { objects: _objects } = await kit.bucket.list({ prefix: _head })
                return _objects.map((it: any) => it.key.slice(_head.length)).filter((key: string) => key && !key.startsWith(HIDDEN))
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
                async kill() {
                        _isWaking = true
                        _host.sleep()
                },
                message(far: any, data: any) {
                        if (_isWaking && _isReply(data)) return void _held.push([far, data])
                        void _host.message(far, data)
                        free()
                },
                async apply({ form, input }: any) {
                        const _reply = await _request('POST', { [TRUST]: await _host.instance().trust() }, JSON.stringify({ name: form, input }))
                        free()
                        const { ok: _ok, error: _error, result: _result }: any = await _reply.json()
                        return _ok ? _result : Promise.reject(new Error(_error))
                },
                async save(fire: (id: string) => void) {
                        await _host.idle()
                        fire(_id)
                        if (_saves.length === 0) _host.instance().onSave()
                        await Promise.all(_saves.splice(0))
                },
                async dump() {
                        free()
                        await _host.idle()
                        await _host.instance().line(() => null)
                        const _treeOf = () => Object.fromEntries(_host.instance().document.getMap(TREE).entries())
                        const _tree = _treeOf()
                        const _found = _devices.db ? await tables(_devices.db) : {}
                        if (_devices.grid) await _devices.grid({ type: 'mend' })
                        return { tree: _tree, mended: _treeOf(), tables: _found, files: await _files() }
                },
                verify: async () => (_devices.db ? checked(_devices.db) : 'ok'),
        }
}
