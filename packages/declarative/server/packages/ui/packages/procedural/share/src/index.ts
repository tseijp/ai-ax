import type * as Y from 'yjs'

export const ORIGIN = 'ui'

export const STYLE = '1'

export interface Input {
        doc: Y.Doc
}

export interface Op {
        type: string
        [key: string]: any
}
