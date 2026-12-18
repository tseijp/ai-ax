import { float, screenCoordinate } from 'three/tsl'
import { TEXEL } from '../const'
import { createMicro } from '../micro'
import { SUB } from './const'

const GAP = TEXEL / SUB

const micro = createMicro(GAP)

export const sample = (from: any) => {
        const at = screenCoordinate.floor().add(0.5).mul(GAP).add(from.mul(TEXEL))
        return { color: micro(at, float(GAP)), output: null }
}
