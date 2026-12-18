import { uint, vec3 } from 'three/tsl'
import { SPAN, UNIT } from './const'
import { drift, split } from './warp'
import type { Layer, Site } from './types'

export const frame = (site: Site, m: number, n: number) => {
        const k = Math.abs(n)
        const last = uint(SPAN - 1)
        const yn = n < 0 ? last.sub(site.y) : site.y
        const fyn = n < 0 ? site.fy.oneMinus() : site.fy
        const xn = n > 0 ? last.sub(site.x) : site.x
        const fxn = n > 0 ? site.fx.oneMinus() : site.fx
        const a = site.x
                .mul(uint(m))
                .add(yn.mul(uint(k)))
                .toVar()
        const b = site.y
                .mul(uint(m))
                .add(xn.mul(uint(k)))
                .toVar()
        return { a, af: site.fx.mul(m).add(fyn.mul(k)), b, bf: site.fy.mul(m).add(fxn.mul(k)) }
}

const wander = (f: any, layer: Layer, octave: number) => {
        const fields = drift(split(f.b, f.bf, layer.waves[octave]), split(f.a, f.af, layer.bands[octave]), layer.salt + 7 + octave)
        const scale = layer.sways[octave] * UNIT * layer.norm
        const gains = vec3(layer.sways[octave], scale / layer.waves[octave], scale / layer.bands[octave])
        return fields.map((field: any) => field.mul(gains))
}

export const sway = (f: any, layer: Layer) => wander(f, layer, 0).map((warp: any) => warp.toVar())
