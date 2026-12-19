import type { Paper } from '../paper/types'
import type { Stage } from '../paper/stage/types'

export interface Slot {
        frame: HTMLElement
        index: number
        count: number
}

export interface Block {
        el: HTMLElement
        arm: (paper: Paper) => void
        measure: (origin: number) => void
        move: (line: number) => void
        pass: (line: number) => void
        getBottom: () => number
        getReach: (from: number, to: number) => number
        clean: () => void
}

export interface Front {
        step: () => void
        aim: (win: HTMLElement, base: number) => void
        jump: (line: number) => void
        seek: (target: Node) => void
        stop: () => void
}

export interface WatchEvents {
        onScroll: (top: number) => void
        onFit: () => void
        onFocus: (target: Node) => void
}

export interface Watch {
        host: (el: HTMLElement | null) => void
        add: (el: HTMLElement) => void
        drop: (el: HTMLElement) => void
}

export interface EngineEvents {
        onOpen: (paper: Stage) => void
        onShut: () => void
}

export interface Engine {
        boot: (root: HTMLElement) => () => void
        host: (el: HTMLElement | null) => void
        scroll: (top: number) => boolean
        resize: () => void
}

export interface Guard {
        isNear: () => boolean
        mount: (el: HTMLElement) => void
        clean: () => void
}

export interface Zoom {
        open: (paper: Stage) => void
        shut: () => void
        host: (el: HTMLElement | null) => void
        reset: () => void
        readView: () => number[] | null
}

export interface Core {
        host: (el: HTMLElement | null) => void
        add: (el: HTMLElement, slot: Slot | null) => void
        drop: (el: HTMLElement) => void
        reset: () => void
        unzoom: () => void
        clean: () => void
}

export interface Press {
        boot: (root: HTMLElement) => () => void
        host: (el: HTMLElement | null) => void
        add: (el: HTMLElement, slot?: Slot) => () => void
        reset: () => void
        unzoom: () => void
}
