import { createRoute, hold, replay } from '@ai-ax/client-r2-executor-device-route'
import { init, mount, pick, reveal, save } from '@ai-ax/client-r2-executor-device-gesture'

const _route = createRoute()

export const DEVICES: Record<string, (detail: any) => any> = {
        mount: () => mount(),
        route: () => _route.read(),
        watch: () => _route.watch(),
        open: (detail) => _route.open(detail),
        leave: () => _route.leave(),
        visit: (url) => _route.visit(url),
        alert: (text) => void window.alert(text),
        pick: (detail) => pick(detail),
        init: (detail) => init(detail),
        save: (pairs) => save(pairs),
        reveal: (id) => reveal(id),
        hold: (event) => hold(event),
        replay: () => replay(),
}
