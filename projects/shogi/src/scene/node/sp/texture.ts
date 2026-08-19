import { RepeatWrapping, SRGBColorSpace, TextureLoader } from 'three/webgpu'
import type { Texture } from 'three/webgpu'

const loader = new TextureLoader()
const cache = new Map<string, Texture>()

export const woodTexture = (name: string) => {
        const hit = cache.get(name)
        if (hit) return hit
        const tex = loader.load(`/wood/${name}.jpg`)
        tex.colorSpace = SRGBColorSpace
        tex.wrapS = RepeatWrapping
        tex.wrapT = RepeatWrapping
        tex.anisotropy = 4
        cache.set(name, tex)
        return tex
}
