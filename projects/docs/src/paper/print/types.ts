import type { Texture } from 'three/webgpu'
import type { Job } from '../types'

export interface Home {
        parent: Node
        next: Node | null
        width: string
        height: string
}

export interface Take {
        (lock: number, left: number, top: number): void
}

export interface Host {
        map: Texture
        lock: any
        span: any
        adopt: (el: HTMLElement | null) => void
        settle: () => Promise<void>
        ask: () => void
        fit: () => void
        clean: () => void
}

export interface Entry {
        el: HTMLElement
        isOver: boolean
        aim: number
        now: number
        dry: number
        still: number
        box: number[]
}

export interface Jobs {
        rect: any
        state: any
        add: (el: Element, isOver?: boolean) => Job
        measure: (lock: number, left: number, top: number) => void
        step: (dt: number) => boolean
        clean: () => void
}

export interface Sweep {
        row: number
        reach: number
        isBack: boolean
}

export interface Screen {
        period: any
        dots: (paper: any, area: any, depth: any) => any
        spots: (paper: any, area: any, depth: any) => any
        fit: () => void
}
