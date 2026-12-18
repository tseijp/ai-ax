import { LinearSRGBColorSpace, WebGPURenderer } from 'three/webgpu'
import { RATIO } from '../const'
import type { Size } from '../types'
import type { StageOptions } from './types'

const STYLE = { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '1' }

export const createView = (options: StageOptions, fail: (why: string) => void) => {
        const canvas = document.createElement('canvas')
        const renderer = new WebGPURenderer({ canvas, antialias: false, alpha: true, depth: false, forceWebGL: options.forceWebGL })
        let isUp = false
        const mark = () => {
                isUp = true
        }
        const init = () => renderer.init().then(mark)
        const fit = (size: Size) => {
                size.width = Math.max(options.root.clientWidth, 1)
                size.height = Math.max(options.root.clientHeight, 1)
                size.ratio = Math.min(window.devicePixelRatio, RATIO)
                renderer.setPixelRatio(size.ratio)
                renderer.setSize(size.width, size.height, false)
        }
        const clean = () => {
                if (isUp) renderer.dispose()
                canvas.remove()
        }
        Object.assign(canvas.style, STYLE)
        options.root.appendChild(canvas)
        renderer.outputColorSpace = LinearSRGBColorSpace
        renderer.onDeviceLost = (info: any) => fail(info.message)
        renderer.onError = (info: any) => fail(info.message)
        renderer.debug.onShaderError = (gl: any, program: any) => fail(gl.getProgramInfoLog(program))
        return { renderer, init, fit, clean }
}
