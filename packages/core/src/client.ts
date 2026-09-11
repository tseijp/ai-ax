import YProvider from 'y-partyserver/provider'
import { ALIAS, BINDING } from './const'
import type { Ai } from './types'
export { createStream } from './client/stream'
export type { StreamItem, StreamSend, StreamTool, StreamUpdate } from './client/stream'
export interface Route {
        room?: string
        path?: string
        host?: string
        party?: string
        synced?: () => void
}
const opened = new WeakSet<object>()
export const client = <T extends object>(ai: T, route: Route = {}): T => {
        if (opened.has(ai)) return ai
        opened.add(ai)
        const { room = ALIAS, path = '', host = location.host, party = BINDING, synced } = route
        const doc = (ai as unknown as Ai).open().data().doc!
        const provider = room ? new YProvider(host, room, doc, { party, params: { path } }) : null
        if (!synced) return ai
        if (!provider || provider.synced) synced()
        else provider.once('synced', () => synced())
        return ai
}
export const hydrate = <T extends object>(ai: T, entries: Record<string, any>, wake: (key: string, value: any) => any = (_key, value) => value): T => {
        if (opened.has(ai)) return ai
        opened.add(ai)
        const a = ai as unknown as Ai
        a.open().tx(() => Object.entries(entries).forEach(([k, v]) => ((a as any)[k] = wake(k, v))))
        return ai
}
