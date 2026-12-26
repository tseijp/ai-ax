import * as Y from 'yjs'
import { TREE } from '@ai-ax/share'
import { createPeer } from '@ai-ax/test-node'
import type { createRoom } from './room.ts'
import type { Given, Kit } from './types.ts'

const _URL = 'http://room/'

export const createClient = async ({ ai, devices }: Given, kit: Kit, room: ReturnType<typeof createRoom>, within: (job: () => any) => any) => {
        const _doc = new Y.Doc()
        const _node = ai.node({ doc: _doc, side: 'client' })
        const _own = Object.entries(ai.layer().sides).filter(([, side]) => side === 'client')
        _own.forEach(([name]) => _node.attach(name, (op: any) => (devices?.[name] ?? (() => null))(op, kit)))
        _doc.getMap('req').observe(room.free)
        let _part = async () => {}
        const join = async () => {
                const _far = (await room.host.request(new Request(`${_URL}?_pk=${kit.name}`, { headers: { Upgrade: 'websocket' } })) as any).webSocket.other
                _far.listen((data: any) => room.message(_far, data), () => undefined)
                const _peer = createPeer(Y, _doc, _far.other, within)
                _part = () => room.host.close(_far).then(_peer.close)
        }
        await join()
        return {
                join,
                apply: ({ form, input }: any) => _node.call(form, input),
                async dump() {
                        await room.host.idle()
                        return { tree: Object.fromEntries(_doc.getMap(TREE).entries()) }
                },
                verify: async () => 'ok',
                kill: () => _part(),
        }
}
