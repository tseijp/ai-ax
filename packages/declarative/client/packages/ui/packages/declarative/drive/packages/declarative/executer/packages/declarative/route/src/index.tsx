import { fire, snap, subscribe } from '@ai-ax/client-ui-share'
import { AREA, encodePath, localOf, routeOf, storageUrl } from '@ai-ax/client-ui-drive-share'
import type { Route } from '@ai-ax/client-ui-drive-share'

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
                const route = routeOf(snap())
                const to = _urlOf(route) + location.hash
                const isHere = location.pathname + location.search + location.hash === to
                if (to === _seen) return
                _seen = to
                fire(AREA, { type: 'seen', ...route })
                if (!isHere) history[_isBack ? 'replaceState' : 'pushState'](null, '', to)
                _isBack = false
        }
        return {
                read: () => _go(true),
                watch() {
                        subscribe(_mirror)
                        window.addEventListener('popstate', () => _go(false))
                        _mirror()
                },
                open: ({ id, kind }: { id: string; kind: string }) => void window.open(kind ? _editor(localOf(snap()).self, kind, id) : storageUrl(id), '_blank'),
                visit: (url: string) => void window.open(url, '_blank'),
        }
}
