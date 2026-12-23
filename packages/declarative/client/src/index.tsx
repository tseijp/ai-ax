import YProvider from 'y-partyserver/provider'
import { ALIAS, BINDING, TREE } from '@ai-ax/share'

export interface Route {
        room?: string
        host?: string
        party?: string
        synced?: () => void
}

const _opened = new WeakMap<object, any>()

export const client = <T extends object>(ai: T, route: Route = {}): T => {
        const { room = ALIAS, host = location.host, party = BINDING, synced } = route
        if (_opened.has(ai)) return ai
        const doc = (ai as any).open({ side: 'client' }).data()
        const provider = room ? new YProvider(host, room, doc, { party, connectionId: String(doc.clientID) }) : null
        _opened.set(ai, provider)
        if (!synced) return ai
        if (!provider || provider.synced) synced()
        if (provider && !provider.synced) provider.once('synced', () => synced())
        return ai
}

export const hydrate = <T extends object>(ai: T, entries: Record<string, any>): T => {
        if (_opened.has(ai)) return ai
        _opened.set(ai, null)
        const doc = (ai as any).open({ side: 'client' }).data()
        doc.transact(() => Object.entries(entries).forEach(([key, value]) => doc.getMap(TREE).set(key, value)))
        return ai
}

export const leave = (ai: object) => void _opened.get(ai)?.destroy()
