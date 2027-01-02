import type * as Y from 'yjs'

export interface Input {
        doc: Y.Doc
        id: string
        base?: string
        hidden?: string[]
        send: (op: object) => Promise<any>
}

export interface Edit {
        text: string
        marks: any[][]
        start: number
        stop: number
        row?: number
        col?: string
        wide?: number
        tall?: number
}

export interface Menu {
        kind: string
        slot: number
        index: number
        x: number
        y: number
}

export interface Look {
        by: string
        desc: boolean
        equal: [col: string, value: string | null] | null
        search: string
        shown: string[]
}

export type Col = [name: string, width: number, kind: string]

export interface State {
        page: string
        top: number
        skip: number
        left: number
        wide: number
        tall: number
        at: any[] | null
        far: any[] | null
        ends: any[] | null
        seat: number | true | null
        keep: number[] | null
        edit: Edit | null
        drag: [index: number, width: number] | null
        menu: Menu | null
        look: Look
        asked: string[] | null
        want: string
        got: string
        result: any[][] | null
        note: string
        moved: any[][][]
}

export interface Snap extends State {
        lefts: number[]
        more: { row: any[] | null; col: Col | null }
        sel: [slot: number, index: number] | null
        picked: [rows: number, cols: number]
        range: [slot: number, index: number, slot: number, index: number] | null
        held: Record<string, { text?: string; marks?: any[][] }>
        id: string
        base: string
        open: Event[]
        pages: string[]
        fields: Col[]
        cols: Col[]
        head: string[]
        rows: any[][]
        styles: Record<string, string>
        marks: Record<string, any[][]>
        meta: Record<string, string>
        last: number
        first: number
        above: number[]
        tail: number[]
        shown: string
        from: number
        count: number
        lost: '' | 'at' | 'far'
}

export interface Event {
        type: string
        [key: string]: any
}

export type Dispatch = (event: Event) => boolean
