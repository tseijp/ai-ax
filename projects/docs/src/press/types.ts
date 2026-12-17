import type { Paper } from '../paper/types'

export interface Block {
        el: HTMLElement
        arm: (paper: Paper) => void
        measure: (base: number) => void
        move: (front: number) => void
        isDone: () => boolean
        clean: () => void
}

export interface Press {
        boot: (root: HTMLElement) => () => void
        host: (el: HTMLElement | null) => void
        add: (el: HTMLElement, base?: HTMLElement | null) => () => void
        reset: () => void
}
