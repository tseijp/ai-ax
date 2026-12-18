import { FloatType, HalfFloatType, LinearFilter, NearestFilter, NodeMaterial, QuadMesh, RenderTarget, Vector2, Vector4, WebGPURenderer } from 'three/webgpu'
import { floor, ivec2, texture, uniform, uv, vec4 } from 'three/tsl'
import { cost, expose, field, scope } from '../../src/paper/micro'
import { TOP } from './const'
import type { Job } from './types'

const PAD = 32

const OVER = 2

const WIDE = 3

const FAR = 128

const encode = (bytes: Uint8Array) => {
        const parts = Array.from({ length: Math.ceil(bytes.length / 32768) }, (_, i) => bytes.subarray(i * 32768, i * 32768 + 32768))
        return btoa(parts.map((part) => String.fromCharCode(...part)).join(''))
}

const createBench = async (size: number, isWebGL: boolean) => {
        const renderer = new WebGPURenderer({ canvas: document.createElement('canvas'), forceWebGL: isWebGL })
        await renderer.init()
        const full = (size + PAD * 2) * OVER
        const near = { minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false }
        const fine = new RenderTarget(full, full, { type: FloatType, ...near })
        const coarse = new RenderTarget(FAR, FAR, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
        const shade = new RenderTarget(size * OVER, size * OVER, { type: HalfFloatType, ...near })
        const view = new RenderTarget(size, size, { depthBuffer: false })
        const [origin, corner] = [uniform(new Vector2()), uniform(new Vector2())]
        const [pitch, mode, lane] = [uniform(1), uniform(0), uniform(0)]
        const [look, tone] = [uniform(new Vector4()), uniform(new Vector4())]
        const lens = uniform(new Vector4(0.6, size * OVER - 1, 0, TOP))
        const mats = [0, 1, 2, 3, 4].map(() => new NodeMaterial())
        const cell = ivec2(floor(uv().mul(size * OVER)))
        const spot = uv().sub(0.5).div(WIDE).add(0.5)
        mats[0].fragmentNode = vec4(uv().y)
        const land = field(origin, uv().mul(full).mul(pitch).div(OVER), pitch.div(OVER))
        mats[1].fragmentNode = lane.greaterThan(0.5).select(land.yxzw, land)
        mats[2].fragmentNode = field(
                corner,
                uv()
                        .mul(size * WIDE)
                        .mul(pitch),
                pitch.mul((size * WIDE) / FAR),
        )
        mats[3].fragmentNode = scope(texture(fine.texture), texture(coarse.texture), cell.add(PAD * OVER), spot, pitch.div(OVER), size * OVER * WIDE)
        mats[4].fragmentNode = expose(texture(shade.texture), ivec2(floor(uv().mul(size))), look, tone, mode, lens)
        const quads = mats.map((m) => new QuadMesh(m))
        const pass = (index: number, target: RenderTarget) => {
                renderer.setRenderTarget(target)
                quads[index].render(renderer)
        }
        const read = async () => {
                const pixels = await renderer.readRenderTargetPixelsAsync(view, 0, 0, size, size)
                return Uint8Array.from({ length: size * size }, (_, i) => pixels[i * 4])
        }
        mode.value = 1
        pass(0, shade)
        pass(4, view)
        const probe = await read()
        const isUp = probe[0] > probe[size * (size - 1)]
        const row = (y: number) => (isUp ? size - 1 - y : y) * size
        const sweep = () => [1, 2, 3].forEach((index) => pass(index, [fine, coarse, shade][index - 1]))
        let last = ''
        const shoot = async (job: Job) => {
                const step = job.field / size
                origin.value.set(job.x - step * (size / 2 + PAD), job.y - step * (size / 2 + PAD))
                corner.value.set(job.x - step * size * WIDE * 0.5, job.y - step * size * WIDE * 0.5)
                pitch.value = step
                mode.value = job.mode ?? 0
                look.value.set(job.look.base, job.look.tilt, job.look.edge, job.look.pit)
                tone.value.set(job.look.sky, job.look.bias, job.look.gain, job.look.noise)
                lens.value.x = Math.max(job.look.soft * OVER, 0.6)
                lens.value.z = job.look.well
                lane.value = job.lane ?? 0
                const key = [job.x, job.y, job.field, job.lane].join()
                if (key !== last) sweep()
                last = key
                pass(4, view)
                const gray = await read()
                return encode(Uint8Array.from({ length: size * size }, (_, i) => gray[row(Math.floor(i / size)) + (i % size)]))
        }
        return { shoot }
}

const benches = new Map<string, any>()

const shoot = async (job: Job) => {
        const key = [job.size, job.isWebGL].join()
        if (!benches.has(key)) benches.set(key, createBench(job.size, !!job.isWebGL))
        const bench = await benches.get(key)
        return bench.shoot(job)
}

Object.assign(window, { shoot, cost })
