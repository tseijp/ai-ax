import { BOARD_D, BOARD_H, BOARD_W, STAND_PC_X, STAND_SP_Z, STAND_SIZE } from './const'
import type { LayoutMode } from './const'
const FOV = 60
const MARGIN = 0.9
const TILT = 10
export const modeOf = (w: number, h: number): LayoutMode => (w >= h ? 'pc' : 'sp')
export const fitCamera = (camera: any, w: number, h: number) => {
        const aspect = w / h
        const half = Math.tan((FOV * Math.PI) / 360)
        const tilt = (TILT * Math.PI) / 180
        const mode = modeOf(w, h)
        const spanW = mode === 'pc' ? STAND_PC_X + STAND_SIZE / 2 : BOARD_W / 2
        const spanD = mode === 'pc' ? BOARD_D / 2 : STAND_SP_Z + STAND_SIZE / 2
        const dh = (spanD * MARGIN * Math.cos(tilt)) / half + spanD * Math.sin(tilt)
        const dw = (spanW * MARGIN) / (half * aspect)
        const d = Math.max(dh, dw)
        camera.up.set(0, 0, -1)
        camera.fov = FOV
        camera.aspect = aspect
        camera.near = 0.02
        camera.far = 8
        camera.position.set(0, BOARD_H + d * Math.cos(tilt), d * Math.sin(tilt))
        camera.lookAt(0, BOARD_H, 0)
        camera.updateProjectionMatrix()
}
