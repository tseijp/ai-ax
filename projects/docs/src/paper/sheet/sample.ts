import { screenCoordinate } from 'three/tsl'
import { TEXEL } from '../const'
import { micro } from '../micro'

export const sample = (from: any, sub: any) => {
        const gap = sub.reciprocal().mul(TEXEL)
        const at = screenCoordinate.floor().add(0.5).mul(gap).add(from.mul(TEXEL))
        return { color: micro(at, gap), output: null }
}
