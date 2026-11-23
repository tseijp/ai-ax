export const AREA = 'drive'

export interface Event {
        type: string
        [key: string]: any
}

export interface Entry {
        id: string
        name: string
        parent: string
        kind: string
        [key: string]: any
}

export interface Node extends Entry {
        depth: number
        isFolder: boolean
        isOpen: boolean
        isActive: boolean
}
