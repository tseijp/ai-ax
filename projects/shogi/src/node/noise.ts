import { NoColorSpace, RepeatWrapping, TextureLoader } from 'three/webgpu'
import { texture } from 'three/tsl'
import type { Texture } from 'three/webgpu'

let cached: Texture | null = null

const fbmTexture = () => {
        if (cached) return cached
        cached = new TextureLoader().load('/noise/fbm.png')
        cached.colorSpace = NoColorSpace
        cached.wrapS = RepeatWrapping
        cached.wrapT = RepeatWrapping
        return cached
}

export const noiseTex = (p: any) => texture(fbmTexture(), p)
export const fbm4 = (p: any) => noiseTex(p).r.sub(0.5).mul(2)
export const fbm8 = (p: any) => noiseTex(p).g.sub(0.5).mul(2)
export const fbm16 = (p: any) => noiseTex(p).b.sub(0.5).mul(2)
export const soft4 = (p: any) => noiseTex(p).a.sub(0.5).mul(2)
