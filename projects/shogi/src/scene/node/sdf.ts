import { ClampToEdgeWrapping, LinearFilter, NoColorSpace, TextureLoader } from 'three/webgpu'
import { step, uv, vec2 } from 'three/tsl'
import { headOf } from '../model/piece'
import { PIECE_SIZES, PIECE_UV_H, SDF_BOX, TEXT_PAD } from '../const'
import type { Texture } from 'three/webgpu'
import type { PieceType } from '../../game'

const loader = new TextureLoader()
const cache = new Map<string, Texture>()

export const sdfTexture = (name: string) => {
        const hit = cache.get(name)
        if (hit) return hit
        const tex = loader.load(`/sdf/${name}.png`)
        tex.colorSpace = NoColorSpace
        tex.minFilter = LinearFilter
        tex.magFilter = LinearFilter
        tex.generateMipmaps = false
        tex.wrapS = ClampToEdgeWrapping
        tex.wrapT = ClampToEdgeWrapping
        cache.set(name, tex)
        return tex
}

export const sdfUv = (type: PieceType) => {
        const head = headOf(PIECE_SIZES[type])
        const fit = SDF_BOX / (PIECE_UV_H * (1 - head) * (1 - 2 * TEXT_PAD))
        const cy = 0.5 - (PIECE_UV_H * head) / 2
        const u = uv()
        const cx = step(0.5, u.x).mul(0.5).add(0.25)
        return vec2(cx.add(u.x.sub(cx).mul(fit)), u.y.sub(cy).mul(fit).add(0.5))
}
