import { fire, hrefOf, snap, subscribe } from '@ai-ax/client-share'
import { AREA, encodePath, localOf, storageUrl } from '@ai-ax/client-r2-share'
import type { Route } from '@ai-ax/client-r2-share'

export { hold, replay } from './hold.ts'

const _routeOf = ({ mode, folder, file }: Record<string, any>): Route => ({ mode: mode ?? '', folder: folder ?? '', file: file ?? '' })

const _DOMAIN = 'glre.dev'

const _read = (): Route => {
        const path = location.pathname.split('/').filter(Boolean).map(decodeURIComponent).join('/')
        const mode = new URLSearchParams(location.search).get('q') ?? ''
        if (path === '') return { mode: mode === 'home' ? '' : mode, folder: '', file: '' }
        if (location.pathname.endsWith('/')) return { mode: '', folder: path, file: '' }
        return { mode: '', folder: '', file: path }
}

const _urlOf = ({ mode, folder, file }: Route) => {
        if (file !== '') return `/${encodePath(file)}`
        if (mode !== '') return `/?q=${encodeURIComponent(mode)}`
        return folder === '' ? '/' : `/${encodePath(folder)}/`
}

const _editor = (self: string, kind: string, id: string) => {
        const host = location.host.replace(new RegExp(`^${self}(?=[.-])`), kind)
        if (kind === self) return `${location.origin}/${encodePath(id)}`
        return `${host === location.host ? `https://${kind}.${_DOMAIN}` : `https://${host}`}/${encodePath(id)}`
}

export const createRoute = () => {
        let _seen = ''
        let _isBack = false
        const _go = (isBoot: boolean) => {
                _isBack = true
                fire(AREA, { type: 'route', ..._read(), isBoot })
        }
        const _mirror = () => {
                const _route = _routeOf(snap())
                const _to = _urlOf(_route) + location.hash
                const _isHere = location.pathname + location.search + location.hash === _to
                if (_to === _seen) return
                _seen = _to
                fire(AREA, { type: 'seen', ..._route })
                if (!_isHere) history[_isBack ? 'replaceState' : 'pushState'](null, '', _to)
                _isBack = false
        }
        return {
                read: () => _go(true),
                watch() {
                        subscribe(_mirror)
                        window.addEventListener('popstate', () => _go(false))
                        window.addEventListener('focus', () => fire(AREA, { type: 'wake', id: _routeOf(snap()).file }))
                        _mirror()
                },
                open: ({ id, kind }: { id: string; kind: string }) => void window.open(kind ? _editor(localOf(snap()).self, kind, id) : storageUrl(id), '_blank'),
                leave: () => location.replace('/'),
                visit: (url: string) => void (URL.canParse(hrefOf(url), location.href) && window.open(hrefOf(url), '_blank', 'noopener')),
        }
}
