import { createArea } from '@ai-ax/client-share'
import { DEVICES } from '@ai-ax/client-r2-executor'
import { AREA, COMPILER } from '@ai-ax/client-r2-share'

export const drive = createArea(AREA, COMPILER, DEVICES)

export { Layout, Left, Main, Preview, Tree } from '@ai-ax/client-r2-executor'

export { PAGES, isDrive, localOf } from '@ai-ax/client-r2-share'

export type { Entry, Event as DriveEvent, Local, Node, Route } from '@ai-ax/client-r2-share'

export { AtomValue, Util, atom, connect, cx, part, setAtom, useAtom, useAtomValue, useSnap, useValue } from '@ai-ax/client-share'

export type { Atom, Source } from '@ai-ax/client-share'
