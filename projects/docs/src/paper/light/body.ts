import { exp, vec3 } from 'three/tsl'
import { DESK, POWER, WHITE } from './const'

const A = vec3(...WHITE.map((r) => (1 / r + r) / 2))
const B = vec3(...WHITE.map((r) => (1 / r - r) / 2))

export const body = (mass: any) => {
        const fade = exp(B.mul(mass).mul(-2 * POWER))
        const back = B.mul(fade.add(1)).div(fade.oneMinus())
        return A.sub(back).mul(-DESK).add(1).div(A.sub(DESK).add(back))
}
