import { BoxGeometry } from 'three/webgpu'
import { STAND_SIZE, STAND_TOP } from '../const'
import { mergeGeometries } from './merge'

const PLATE_T = 0.018
const LEG_W = 0.016
const APRON_H = 0.016
const APRON_T = 0.006
const RAIL_H = 0.012
const RAIL_T = 0.008
const RAIL_Y = 0.06

export const standGeometry = () => {
        const parts: BoxGeometry[] = []
        const add = (w: number, h: number, d: number, x: number, y: number, z: number) => {
                const box = new BoxGeometry(w, h, d)
                box.translate(x, y, z)
                parts.push(box)
        }
        const off = STAND_SIZE / 2 - 0.016
        const legH = STAND_TOP - PLATE_T
        add(STAND_SIZE, PLATE_T, STAND_SIZE, 0, STAND_TOP - PLATE_T / 2, 0)
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(LEG_W, legH, LEG_W, sx * off, legH / 2, sz * off)
        const apronY = legH - APRON_H / 2
        const span = off * 2 - LEG_W
        for (const s of [-1, 1]) {
                add(span, APRON_H, APRON_T, 0, apronY, s * off)
                add(APRON_T, APRON_H, span, s * off, apronY, 0)
                add(span, RAIL_H, RAIL_T, 0, RAIL_Y, s * off)
                add(RAIL_T, RAIL_H, span, s * off, RAIL_Y, 0)
        }
        return mergeGeometries(parts)
}
