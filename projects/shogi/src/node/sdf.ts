import { ClampToEdgeWrapping, LinearFilter, NoColorSpace, TextureLoader } from 'three/webgpu'
import type { Texture } from 'three/webgpu'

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
