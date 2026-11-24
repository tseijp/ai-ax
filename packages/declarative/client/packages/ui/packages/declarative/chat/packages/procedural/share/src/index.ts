export const AREA = 'chat'

export interface Event {
        type: string
        [key: string]: any
}

export interface Talk {
        role: string
        text: string
        tools: string[]
}
