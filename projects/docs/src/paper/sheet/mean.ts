import { Fn, Loop, screenCoordinate, screenSize, texture, vec2, vec4 } from 'three/tsl'
import type { Texture } from 'three/webgpu'

export const mean = (map: Texture, taps: number) => {
        const run = Fn(() => {
                const base = screenCoordinate.floor()
                const sum = vec4(0).toVar()
                Loop(taps, taps, ({ i, j }: any) => {
                        const at = base.add(vec2(i, j).add(0.5).div(taps)).div(screenSize)
                        sum.addAssign(texture(map, at).level(0))
                })
                return sum.div(taps * taps)
        })
        return { color: run(), output: null }
}
