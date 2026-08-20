import { useFrame, useThree } from '@react-three/fiber'
import { facing, fitCamera, fitOf, modeOf } from './camera'
import { hoverScan } from '../clicks'
import { BOARD_D, BOARD_H, BOARD_W } from './const'
const SWAY = 0.1
const PAN = 0.5
const DAMP = 0.01
const state = { x: 0, z: 0 }
const sway = (camera: any, w: number, h: number, px: number, py: number, dt: number) => {
        const fit = fitOf(w, h)
        if (!SWAY || fit.mode === 'sp') return fitCamera(camera, w, h)
        const f = facing()
        const reachX = (Math.max(0, fit.spanW - fit.d * fit.half * fit.aspect) + BOARD_W * 0.05) * SWAY
        const reachZ = (Math.max(0, fit.spanD - fit.d * fit.half) + BOARD_D * 0.06) * SWAY
        const k = 1 - Math.pow(1 - Math.min(DAMP, 1), dt * 60)
        state.x += (px * reachX - state.x) * k
        state.z += (-py * reachZ - state.z) * k
        camera.up.set(0, 0, -f)
        camera.position.set(f * state.x * PAN, BOARD_H + fit.d * Math.cos(fit.tilt), f * (state.z * PAN + fit.d * Math.sin(fit.tilt)))
        camera.lookAt(f * state.x, BOARD_H, f * state.z)
}
export const CameraSway = () => {
        const size = useThree((s) => s.size)
        useFrame((s, dt) => {
                sway(s.camera, size.width, size.height, s.pointer.x, s.pointer.y, dt)
                hoverScan(s, modeOf(size.width))
        })
        return null
}
