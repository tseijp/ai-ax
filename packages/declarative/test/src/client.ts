import * as Y from 'yjs'
import { TREE } from '@ai-ax/share'
import { OPEN, createPeer } from '@ai-ax/test-node'
import type { createRoom } from './room.ts'
import type { Given, Kit } from './types.ts'

const _URL = 'http://room/'

export const createClient = async ({ ai, machines }: Given, kit: Kit, room: ReturnType<typeof createRoom>, within: (job: () => any) => any) => {
        const _doc = new Y.Doc()
        const _node = ai.node({ doc: _doc, side: 'client' })
        const _own = Object.entries(ai.layer().sides).filter(([, side]) => side === 'client')
        _own.forEach(([name]) => _node.attach(name, (op: any) => (machines?.[name] ?? (() => null))(op, kit)))
        _doc.getMap('req').observe(room.free)
        let _part = async () => {}
        let _joined: Promise<any> = Promise.resolve()
        // @NOTE y-partyserver の provider と同じく、server が切断したら、接続できるまで reconnect する
        const _dial = async (): Promise<any> => {
                const _far = (await room.host.request(new Request(`${_URL}?_pk=${kit.name}`, { headers: { Upgrade: 'websocket' } })) as any).webSocket.other
                if (_far.readyState !== OPEN) return _dial()
                const _lost = () => {
                        _peer.close()
                        void join()
                }
                _far.listen((data: any) => room.message(_far, data), () => undefined)
                const _peer = createPeer(Y, _doc, _far.other, within, _lost)
                _part = () => room.host.close(_far).then(_peer.close)
        }
        const join = () => (_joined = _dial())
        await join()
        return {
                join,
                apply: ({ form, input }: any) => _joined.then(() => _node.call(form, input)),
                async dump() {
                        await room.host.idle()
                        await _joined
                        await room.host.idle()
                        return { tree: Object.fromEntries(_doc.getMap(TREE).entries()) }
                },
                verify: async () => 'ok',
                kill: () => _part(),
        }
}
