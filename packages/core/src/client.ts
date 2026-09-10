import YProvider from 'y-partyserver/provider'
import * as Y from 'yjs'
import { init } from './index/action'
import { BINDING, ALIAS } from './const'
import type { Ai } from './index'
import type { Call } from './index/action'
export { createStream } from './client/stream'
export { ALIAS } from './const'
export type { StreamItem, StreamSend, StreamTool, StreamUpdate } from './client/stream'
export interface Route {
        room?: string
        path?: string
        host?: string
        party?: string
        doc?: Y.Doc
}
export interface Link {
        doc: Y.Doc
        call: Call
        synced: (fn: () => void) => void
        leave: () => void
}
let current: Link | null = null
let leaves = new Set<() => void>()
const connect = (route: Route = {}): Link => {
        current?.leave()
        const { room = '', path = '', host = location.host, party = BINDING, doc } = route
        const provider = room ? new YProvider(host, room, doc, { party, params: { path } }) : null
        const target = provider?.doc ?? doc ?? new Y.Doc()
        return (current = {
                doc: target,
                call: init(target),
                synced(fn: () => void) {
                        if (!provider || provider.synced) return void fn()
                        provider.once('synced', () => fn())
                },
                leave() {
                        leaves.forEach((fn) => fn())
                        leaves = new Set()
                        provider?.destroy()
                },
        })
}
const opened = new WeakSet<object>()
export const client = <T extends object>(ai: T, route: Route = {}): T => {
        if (opened.has(ai)) return ai
        opened.add(ai)
        const link = connect({ room: ALIAS, ...route })
        ;(ai as Ai).use({ link })
        return ai
}
export const hydrate = <T extends object>(ai: T, entries: Record<string, any>, wake: (key: string, value: any) => any = (_key, value) => value): T => {
        if (opened.has(ai)) return ai
        opened.add(ai)
        const link = connect({})
        link.doc.transact(() => Object.entries(entries).forEach(([k, v]) => link.doc.getMap('tree').set(k, wake(k, v))))
        ;(ai as Ai).use({ link })
        return ai
}
