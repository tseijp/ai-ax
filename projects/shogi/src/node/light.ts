import { BoxGeometry, Color, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Scene } from 'three/webgpu'
import { abs, clamp, color, fract, min, mix, oneMinus, smoothstep, uv, vec2 } from 'three/tsl'
import { Fn, If, Loop, float, int, max, texture, interleavedGradientNoise, screenCoordinate, vogelDiskSample } from 'three/tsl'
import { FLOOR_SIZE } from '../const'

const BLOCKERS = 8
const TAPS = 16
const SEARCH = 0.008
const SPREAD = 0.7
const BASE = 0.0005
const CAP = 0.03

export const pcssFilter = Fn(({ depthTexture, shadowCoord }: any) => {
        const phi = interleavedGradientNoise(screenCoordinate.xy).mul(6.28318530718)
        const sumDepth = float(0).toVar()
        const count = float(0).toVar()
        Loop(BLOCKERS, ({ i }: any) => {
                const duv = shadowCoord.xy.add(vogelDiskSample(i, int(BLOCKERS), phi).mul(SEARCH))
                const d = texture(depthTexture, duv).toVar()
                If(d.lessThan(shadowCoord.z), () => {
                        sumDepth.addAssign(d)
                        count.addAssign(1)
                })
        })
        const zBlocker = sumDepth.div(max(count, 1))
        const radius = clamp(shadowCoord.z.sub(zBlocker).mul(SPREAD).add(BASE), BASE, CAP)
        const lit = float(0).toVar()
        Loop(TAPS, ({ i }: any) => {
                const duv = shadowCoord.xy.add(vogelDiskSample(i, int(TAPS), phi.add(2.399963)).mul(radius))
                lit.addAssign(texture(depthTexture, duv).compare(shadowCoord.z))
        })
        return count.greaterThan(0).select(lit.div(TAPS), float(1))
})

export interface LightRig {
        sunPosition: [number, number, number]
        sunColor: string
        sunIntensity: number
        ambientColor: string
        ambientIntensity: number
        skyColor: string
        groundColor: string
        hemiIntensity: number
}

const key = (pos: [number, number, number], sun: string, si: number, amb: string, ai: number, sky: string, gnd: string, hi: number): LightRig => ({
        sunPosition: pos,
        sunColor: sun,
        sunIntensity: si,
        ambientColor: amb,
        ambientIntensity: ai,
        skyColor: sky,
        groundColor: gnd,
        hemiIntensity: hi,
})

const NIGHT = key([-0.4, 1.28, -0.9], '#ffb26a', 0.5, '#41372b', 0.3, '#2b2a33', '#3e3524', 0.14)

const KEYS: [number, LightRig][] = [
        [5, NIGHT],
        [6, key([-0.9, 0.6, -2.6], '#ffc98f', 1.8, '#e5cfae', 0.38, '#b8c4d8', '#8d7c4c', 0.26)],
        [9, key([-0.6, 1.36, -2.4], '#ffe0b0', 2.9, '#dfe3e8', 0.44, '#c2d2e6', '#93824f', 0.38)],
        [12, key([-0.35, 1.1, -2.0], '#fff2df', 3.3, '#dde4ec', 0.5, '#cfdcea', '#98874f', 0.45)],
        [15, key([0.5, 1.28, -2.4], '#ffe3b4', 2.9, '#e2e0da', 0.44, '#c8d2de', '#93824f', 0.38)],
        [18, key([1.0, 0.5, -2.7], '#ffb877', 1.7, '#e8d0a8', 0.38, '#b0a9b8', '#8a7748', 0.22)],
        [19, NIGHT],
]

const mixN = (a: number, b: number, t: number) => a + (b - a) * t
const mixC = (a: string, b: string, t: number) => '#' + new Color(a).lerp(new Color(b), t).getHexString()
const mixV = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
        mixN(a[0], b[0], t),
        mixN(a[1], b[1], t),
        mixN(a[2], b[2], t),
]

const mixRig = (a: LightRig, b: LightRig, t: number): LightRig => ({
        sunPosition: mixV(a.sunPosition, b.sunPosition, t),
        sunColor: mixC(a.sunColor, b.sunColor, t),
        sunIntensity: mixN(a.sunIntensity, b.sunIntensity, t),
        ambientColor: mixC(a.ambientColor, b.ambientColor, t),
        ambientIntensity: mixN(a.ambientIntensity, b.ambientIntensity, t),
        skyColor: mixC(a.skyColor, b.skyColor, t),
        groundColor: mixC(a.groundColor, b.groundColor, t),
        hemiIntensity: mixN(a.hemiIntensity, b.hemiIntensity, t),
})

export const lightRig = (hour: number): LightRig => {
        const h = ((hour % 24) + 24) % 24
        if (h < 5 || h > 19) return NIGHT
        for (let i = 0; i < KEYS.length - 1; i++) {
                const [h0, a] = KEYS[i]
                const [h1, b] = KEYS[i + 1]
                if (h >= h0 && h <= h1) return mixRig(a, b, (h - h0) / (h1 - h0))
        }
        return NIGHT
}

const flat = (c: string, k: number) => {
        const m = new MeshBasicNodeMaterial()
        m.colorNode = color(new Color(c).multiplyScalar(k))
        return m
}

const shojiMat = (paper: Color, k: number) => {
        const m = new MeshBasicNodeMaterial()
        const u = uv()
        const g = fract(u.mul(vec2(14, 9)))
        const d = min(min(g.x, oneMinus(g.x)), min(g.y, oneMinus(g.y)))
        const bar = oneMinus(smoothstep(0.025, 0.06, d))
        const mid = oneMinus(smoothstep(0.004, 0.012, abs(u.x.sub(0.5))))
        m.colorNode = mix(color(paper).mul(k), color(new Color('#503a22').multiplyScalar(0.2 + k * 0.15)), clamp(bar.add(mid), 0, 1))
        return m
}

const put = (scene: Scene, mesh: Mesh, x: number, y: number, z: number, ry: number, rx: number) => {
        mesh.position.set(x, y, z)
        mesh.rotation.set(rx, ry, 0)
        scene.add(mesh)
}

export const envScene = (hour: number) => {
        const rig = lightRig(hour)
        const scene = new Scene()
        const k = Math.max(0.15, Math.min(1, rig.sunIntensity / 3))
        const paper = new Color('#fdf7e9').lerp(new Color(rig.sunColor), 0.35)
        const H = 2.3
        const R = FLOOR_SIZE / 2
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, H), shojiMat(paper, 0.4 + k * 2.4)), -R, H / 2, 0, Math.PI / 2, 0)
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, H), flat('#6b5a42', 0.05 + k * 0.28)), R, H / 2, 0, -Math.PI / 2, 0)
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, H), flat('#6b5a42', 0.04 + k * 0.22)), 0, H / 2, -R, 0, 0)
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, H), flat('#6b5a42', 0.04 + k * 0.22)), 0, H / 2, R, Math.PI, 0)
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE), flat('#8d7d4a', 0.05 + k * 0.3)), 0, 0, 0, 0, -Math.PI / 2)
        put(scene, new Mesh(new PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE), flat('#241b12', 0.02 + k * 0.08)), 0, H, 0, 0, Math.PI / 2)
        const dark = flat('#312213', 0.05 + k * 0.16)
        put(scene, new Mesh(new BoxGeometry(0.11, H, 0.11), dark), -R + 0.07, H / 2, -R + 0.07, 0, 0)
        put(scene, new Mesh(new BoxGeometry(0.11, H, 0.11), dark), -R + 0.07, H / 2, R - 0.07, 0, 0)
        put(scene, new Mesh(new BoxGeometry(0.06, 0.14, FLOOR_SIZE), dark), -R + 0.05, 1.95, 0, 0, 0)
        return scene
}
