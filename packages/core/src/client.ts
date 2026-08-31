import YProvider from 'y-partyserver/provider'
import * as Y from 'yjs'
import { init } from './action'
import { BINDING } from './const'
import type { Call } from './action'
export { action, actions, bind, data, init, side } from './action'
export { createStream } from './browser/stream'
export { ALIAS, BINDING } from './const'
export type { ActMeta, ActionDef, Side } from './types'
export type { StreamItem, StreamSend, StreamTool, StreamUpdate } from './browser/stream'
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
export const onLeave = (fn: () => void) => void leaves.add(fn)
export const connect = (route: Route = {}): Link => {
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
