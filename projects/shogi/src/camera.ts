import { BOARD_D, BOARD_H, BOARD_W } from './const'
import type { LayoutMode } from './const'
const FOV = 35
export const modeOf = (w: number, h: number): LayoutMode => (w >= h ? 'pc' : 'sp')
export const fitCamera = (camera: any, w: number, h: number) => {
        const aspect = w / h
        const half = Math.tan((FOV * Math.PI) / 360)
        const dh = (BOARD_D * 1.12) / 2 / half
        const dw = (BOARD_W * 1.06) / 2 / (half * aspect)
        const d = aspect >= 1 ? dh : dw
        camera.up.set(0, 0, -1)
        camera.fov = FOV
        camera.aspect = aspect
        camera.near = 0.02
        camera.far = 8
        camera.position.set(0, BOARD_H + d, d * 0.12)
        camera.lookAt(0, BOARD_H, 0)
        camera.updateProjectionMatrix()
}
