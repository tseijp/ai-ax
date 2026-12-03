import { fire, run } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-r2-share'
import { createRoute } from '@ai-ax/client-r2-executor-route'
import { mount, pick, save } from '@ai-ax/client-r2-executor-gesture'

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-r2-executor-dom'

const _route = createRoute()

const _held = new Map<string, any>()

const _replay = () => {
        const found = [..._held.values()]
        _held.clear()
        found.forEach((event) => fire(AREA, event))
}

const _EMITS: Record<string, (detail: any) => any> = {
        mount: () => mount(),
        route: () => _route.read(),
        watch: () => _route.watch(),
        open: (detail) => _route.open(detail),
        visit: (url) => _route.visit(url),
        alert: (text) => void window.alert(text),
        pick: (detail) => pick(detail),
        save: (pairs) => save(pairs),
        hold: (event) => void _held.set(event.type, event),
        replay: () => _replay(),
}

export const execute = (bytes: Uint8Array) => run(bytes).reduce((_: any, { type, detail }) => _EMITS[type]?.(detail), undefined)
