import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-share'
import { compile, types } from '@ai-ax/client-r2-compiler'
import { execute } from '@ai-ax/client-r2-executor'
import { AREA } from '@ai-ax/client-r2-share'
import type { Event } from '@ai-ax/client-r2-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const drive = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-r2-executor'

export { PAGES, isDrive, localOf } from '@ai-ax/client-r2-share'

export type { Entry, Event as DriveEvent, Local, Node, Route } from '@ai-ax/client-r2-share'

export { AtomValue, Util, atom, connect, cx, part, setAtom, useAtom, useAtomValue, useSnap, useValue } from '@ai-ax/client-share'

export type { Atom, Source } from '@ai-ax/client-share'
