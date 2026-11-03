export interface Item {
        id: string
        label: string
        icon?: string
        color?: string
        desc?: string
        top?: boolean
        disabled?: boolean
        menu?: boolean
        tail?: string
}
export interface Point {
        x: number
        y: number
}
export interface Placed {
        x: number
        y: number
        h: number
}
export interface PlaceInput {
        align?: 'left' | 'right'
        point?: Point | null
        gap?: number
        margin?: number
}
export interface Service {
        id: string
        label: string
        noun: string
        icon: string
        color: string
}
