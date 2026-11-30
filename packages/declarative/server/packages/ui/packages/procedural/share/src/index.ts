import type * as Y from 'yjs'

export const OPS = ['set', 'del', 'say', 'fail', 'undo', 'redo']

export const OP: Record<string, number> = Object.fromEntries(OPS.map((name, at) => [name, at]))

export const ORIGIN = 'ui'

export const STYLE = '1'

export interface Input {
        doc: Y.Doc
}

export interface Op {
        type: string
        [key: string]: any
}

export interface Landed {
        key: string
        section: string
        id?: string
}
