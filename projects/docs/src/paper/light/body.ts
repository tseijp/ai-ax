import { exp, vec3 } from 'three/tsl'
import { DESK, PAPER, POWER, WHITE } from './const'

const A = WHITE.map((r) => (1 / r + r) / 2)
const B = WHITE.map((r) => (1 / r - r) / 2)

const readTone = (tone: number) => ((tone / 255 + 0.055) / 1.055) ** 2.4

const readSheet = (a: number, b: number) => {
        const back = b / Math.tanh(b * POWER)
        return (1 - DESK * (a - back)) / (a - DESK + back)
}

const ODD = A.map((a) => 1 - a * DESK)

const EVEN = B.map((b) => b * DESK)

const EXPOSE = PAPER.map((tone, i) => readTone(tone) / readSheet(A[i], B[i]))

export const body = (mass: any) => {
        const fade = exp(vec3(...B).mul(mass).mul(-2 * POWER))
        const back = vec3(...B).mul(fade.add(1)).div(fade.oneMinus())
        const sheet = vec3(...A).sub(back).mul(-DESK).add(1).div(vec3(...A).sub(DESK).add(back))
        return sheet.mul(vec3(...EXPOSE))
}

const rise = (mass: any) => {
        const turn = vec3(...B).mul(mass).mul(POWER)
        const grow = exp(turn)
        const fall = exp(turn.negate())
        return grow.sub(fall).mul(vec3(...ODD)).add(grow.add(fall).mul(vec3(...EVEN)))
}

export const well = (mass: any, sunk: any) => rise(mass.add(sunk)).div(rise(mass))
