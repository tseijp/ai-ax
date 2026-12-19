import type { Texture, WebGPURenderer } from 'three/webgpu'

export interface Size {
        width: number
        height: number
        ratio: number
}

export interface Shared {
        renderer: WebGPURenderer
        size: Size
        scroll: any
        time: any
        wake: () => void
}

export interface Sheet {
        relief: Texture
        grain: Texture
        tile: number
        depth: number
}

export interface Ground {
        fibre: any
        draw: any
}

export interface Layer {
        map: any
        near: (ground: Ground) => any
        step: (dt: number) => boolean
        shift: (dy: number) => void
        reset: () => void
        clean: () => void
}

export interface Job {
        set: (progress: number) => void
        drop: () => void
}

export interface Ink extends Layer {}

export interface Print extends Layer {
        isLive: boolean
        host: (el: HTMLElement | null) => void
        settle: () => Promise<void>
        job: (el: Element) => Job
}

export interface Paper {
        isLive: boolean
        ready: Promise<void>
        host: (el: HTMLElement | null) => void
        scroll: (y: number) => boolean
        job: (el: Element) => Job
        resize: () => void
        clean: () => void
}

export interface PaperOptions {
        root: HTMLElement
        seed?: number
}
