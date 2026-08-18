import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { abs, clamp, color, float, fract, length, mix, normalLocal, oneMinus, smoothstep, step, texture, uv, vec2 } from 'three/tsl'
import { woodTexture } from './texture'
import { BOARD_W, BOARD_D, GRID_W, GRID_D, CELL_W, CELL_D } from '../../const'

const lineDist = (t: any) => abs(fract(t.add(0.5)).sub(0.5))

export const spBoardMaterial = () => {
        const m = new MeshPhysicalNodeMaterial()
        const base = texture(woodTexture('wood'), vec2(uv().y, uv().x)).rgb.mul(1.04)
        const gx = uv().x.sub(0.5).mul(BOARD_W)
        const gz = uv().y.sub(0.5).mul(BOARD_D)
        const lx = gx.add(GRID_W / 2).div(CELL_W)
        const lz = gz.add(GRID_D / 2).div(CELL_D)
        const inGrid = step(abs(gx), GRID_W / 2 + 0.0004).mul(step(abs(gz), GRID_D / 2 + 0.0004))
        const vl = oneMinus(smoothstep(0.00022, 0.0004, lineDist(lx).mul(CELL_W)))
        const hl = oneMinus(smoothstep(0.00022, 0.0004, lineDist(lz).mul(CELL_D)))
        const sd = length(vec2(abs(gx).sub(CELL_W * 1.5), abs(gz).sub(CELL_D * 1.5)))
        const star = oneMinus(smoothstep(0.0015, 0.0021, sd))
        const top = step(0.5, normalLocal.y)
        const ink = clamp(vl.add(hl).add(star), 0, 1).mul(inGrid).mul(top)
        m.colorNode = mix(base, color('#191008'), ink.mul(0.94))
        m.roughnessNode = mix(float(0.45), float(0.26), ink)
        m.clearcoat = 0.1
        m.clearcoatRoughness = 0.4
        return m
}
