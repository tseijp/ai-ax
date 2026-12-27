import { ALIAS, BINDING, TREE } from '@ai-ax/share'
import { createLine } from './line.ts'

export interface Route {
        room?: string
        host?: string
        party?: string
        synced?: () => void
        refused?: () => void
        cut?: (isCut: boolean) => void
        back?: () => void
}

const _opened = new WeakMap<object, any>()

const _REFUSED = 403

const _UNKNOWN = 401

const _PAUSE = 2000

const _AGAIN = 60000

const _isAgain = () => (performance.getEntriesByType('navigation')[0] as any)?.type === 'reload'

const _settle = () => void (document.activeElement as HTMLElement | null)?.blur()

export const client = <T extends object>(ai: T, route: Route = {}): T => {
        const { room = ALIAS, host = location.host, party = BINDING, synced, refused, cut, back } = route
        if (_opened.has(ai)) return ai
        const doc = (ai as any).open({ side: 'client' }).data()
        const provider = room ? createLine(host, room, doc, { party, connectionId: String(doc.clientID) }) : null
        const closed = async () => {
                const { status } = await fetch(`${location.protocol}//${host}/parties/${party}/${room}`).catch(() => ({ status: 0 }))
                if (!provider!.shouldConnect || ![_REFUSED, _UNKNOWN].includes(status)) return
                provider!.disconnect()
                if (status === _UNKNOWN && (_isSeen || !_isAgain())) return location.reload()
                refused?.()
        }
        let _isSeen = false
        let _isDirty = false
        let _late: any = null
        let _isOff = false
        let _told = 0
        const lined = (isOn: boolean) => {
                const isBack = isOn && _isOff && Date.now() - _told > _AGAIN
                clearTimeout(_late)
                _isDirty = _isDirty && !isOn
                _isOff = !isOn
                if (isBack) _told = Date.now()
                if (isBack) back?.()
                if (isOn) cut?.(false)
                else _late = setTimeout(() => cut?.(true), _PAUSE)
        }
        const watched = () => {
                _isSeen = true
                provider!.on('sync', lined)
                doc.on('update', (_: any, origin: any) => (_isDirty ||= origin !== provider && !provider!.synced))
                window.addEventListener('beforeunload', (e) => void (_isDirty && e.preventDefault()))
        }
        _opened.set(ai, provider)
        if (provider) window.addEventListener('pagehide', _settle)
        if (provider) provider.on('connection-close', () => void closed())
        if (provider) provider.once('synced', watched)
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

export { createLine }
