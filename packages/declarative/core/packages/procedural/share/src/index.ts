import type * as Y from 'yjs'

export type Item = [name: string, args: any, to?: number, label?: string]

export interface Statement {
        text: string
        code: Uint8Array
}

export interface Layer {
        state: Record<string, any>
        config: Record<string, any>
        statements: Record<string, Statement>
        inputs: Record<string, any>
        sides: Record<string, string>
}

export interface NodeInput {
        doc: Y.Doc
        side: string
        id: string
        isAlone?: () => boolean
}
