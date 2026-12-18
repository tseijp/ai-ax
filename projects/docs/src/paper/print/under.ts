import { vec3 } from 'three/tsl'
import { MICRON } from '../const'
import { LAND, SLIP, UNDER } from './const'

const TURN = LAND.map((angle) => (angle * Math.PI) / 180)

const ACROSS = TURN.map(Math.cos)

const DOWN = TURN.map(Math.sin)

const grey = (colour: any) => colour.r.max(colour.g).max(colour.b).oneMinus().toVar()

const pick = (way: number[], fore: any, back: any) => vec3(...way.map((v) => (v >= 0 ? fore : back)))

export const support = (taps: any[], unit: any, laid: any) => {
        const [here, east, west, south, north] = taps.map(grey)
        const across = pick(ACROSS, west, east).sub(here).mul(vec3(...ACROSS.map(Math.abs)))
        const down = pick(DOWN, north, south).sub(here).mul(vec3(...DOWN.map(Math.abs)))
        const moved = across.add(down).mul(unit).mul(SLIP / MICRON).add(here)
        return moved.sub(here.mul(laid.w)).max(0).mul(laid.xyz).mul(UNDER)
}
