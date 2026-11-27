import { run } from '@ai-ax/client-ui-share'
import { createRoute } from '@ai-ax/client-ui-drive-executor-route'
import { mount, pick, save } from '@ai-ax/client-ui-drive-executor-gesture'

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-ui-drive-executor-dom'

const _route = createRoute()

const _EMITS: Record<string, (detail: any) => any> = {
        mount: () => mount(),
        route: () => _route.read(),
        watch: () => _route.watch(),
        open: (detail) => _route.open(detail),
        visit: (url) => _route.visit(url),
        alert: (text) => void window.alert(text),
        pick: (detail) => pick(detail),
        save: (pairs) => save(pairs),
}

export const execute = (bytes: Uint8Array) => run(bytes).reduce((_: any, { type, detail }) => _EMITS[type]?.(detail), undefined)
