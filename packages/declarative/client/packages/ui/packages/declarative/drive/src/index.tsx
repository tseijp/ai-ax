import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-drive-compiler'
import { execute } from '@ai-ax/client-ui-drive-executer'
import { AREA } from '@ai-ax/client-ui-drive-share'
import type { Event } from '@ai-ax/client-ui-drive-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const drive = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-ui-drive-executer'

export { PAGES, isDrive, localOf } from '@ai-ax/client-ui-drive-share'

export type { Entry, Event as DriveEvent, Local, Node, Route } from '@ai-ax/client-ui-drive-share'
