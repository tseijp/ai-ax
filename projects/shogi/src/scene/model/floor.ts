import { PlaneGeometry } from 'three/webgpu'
import { FLOOR_SIZE } from '../const'
import type { BufferGeometry } from 'three/webgpu'
import type { LayoutMode } from '../const'

export const TATAMI_PITCH = 0.014
export const TATAMI_AMP = 0.001
export const TATAMI_MAT_W = 0.88
export const TATAMI_MAT_L = 1.76
export const TATAMI_HERI = 0.016

const NX = 56
const NZ = 720

const smooth = (t: number) => t * t * (3 - 2 * t)

const hash2 = (x: number, z: number) => {
        const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453
        return s - Math.floor(s)
}

const noise2 = (x: number, z: number) => {
        const ix = Math.floor(x)
        const iz = Math.floor(z)
        const fx = smooth(x - ix)
        const fz = smooth(z - iz)
        const a = hash2(ix, iz)
        const b = hash2(ix + 1, iz)
        const c = hash2(ix, iz + 1)
        const d = hash2(ix + 1, iz + 1)
        return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz
}

const borderDist = (t: number, pitch: number) => {
        const c = t - Math.floor(t / pitch) * pitch
        return Math.min(c, pitch - c)
}

const heightAt = (px: number, pz: number) => {
        const wob = (noise2(px * 2.6, pz * 1.2) - 0.5) * 0.7
        const row = Math.floor(pz / TATAMI_PITCH)
        const straw = 0.78 + 0.44 * noise2(px * 3.3, row * 0.731)
        const ridge = Math.sin((pz * Math.PI * 2) / TATAMI_PITCH + wob) * TATAMI_AMP * straw
        const ground = (noise2(px * 0.7, pz * 0.7) - 0.5) * TATAMI_AMP * 0.6
        const heriDist = Math.min(borderDist(px, TATAMI_MAT_W), borderDist(pz, TATAMI_MAT_L))
        const flat = smooth(Math.min(Math.max((heriDist - TATAMI_HERI) / TATAMI_HERI, 0), 1))
        return ridge * flat + (1 - flat) * TATAMI_AMP * 0.5 + ground
}

const plane = (nx: number, nz: number) => {
        const geometry = new PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE, nx, nz)
        geometry.rotateX(-Math.PI / 2)
        return geometry
}

const tatamiFloor = () => {
        const geometry = plane(NX, NZ)
        const pos = geometry.attributes.position
        const st = geometry.attributes.uv
        for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(st.getX(i) * FLOOR_SIZE, st.getY(i) * FLOOR_SIZE))
        geometry.computeVertexNormals()
        return geometry
}

const cache = new Map<LayoutMode, BufferGeometry>()

export const floorGeometry = (mode: LayoutMode = 'pc') => {
        const hit = cache.get(mode)
        if (hit) return hit
        const geometry = mode === 'sp' ? plane(1, 1) : tatamiFloor()
        cache.set(mode, geometry)
        return geometry
}
