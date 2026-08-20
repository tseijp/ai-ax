import { play } from '../room/play'
import { BOARD_D, BOARD_H, BOARD_W, STAND_PC_X, STAND_SP_Z, STAND_SIZE } from './const'
import type { LayoutMode } from './const'
export const facing = () => (play.side() === 'gote' ? -1 : 1)
const FOV = 30
const MARGIN = 0.9
const TILT = 10
const PC_MIN_W = 640
export const modeOf = (w: number): LayoutMode => (w >= PC_MIN_W ? 'pc' : 'sp')
export const fitOf = (w: number, h: number) => {
        const aspect = w / h
        const half = Math.tan((FOV * Math.PI) / 360)
        const tilt = (TILT * Math.PI) / 180
        const mode = modeOf(w)
        const spanW = mode === 'pc' ? STAND_PC_X + STAND_SIZE / 2 : BOARD_W / 2
        const spanD = mode === 'pc' ? BOARD_D / 2 : STAND_SP_Z + STAND_SIZE / 2
        const dh = (spanD * MARGIN * Math.cos(tilt)) / half + spanD * Math.sin(tilt)
        const dw = (spanW * MARGIN) / (half * aspect)
        const d = Math.max(dh, dw)
        return { aspect, half, tilt, mode, spanW, spanD, d }
}
export const fitCamera = (camera: any, w: number, h: number) => {
        const fit = fitOf(w, h)
        const f = facing()
        camera.up.set(0, 0, -f)
        camera.fov = FOV
        camera.aspect = fit.aspect
        camera.near = 0.02
        camera.far = 8
        camera.position.set(0, BOARD_H + fit.d * Math.cos(fit.tilt), f * fit.d * Math.sin(fit.tilt))
        camera.lookAt(0, BOARD_H, 0)
        camera.updateProjectionMatrix()
}
