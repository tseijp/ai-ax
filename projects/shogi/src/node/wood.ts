import { color, mix, sin, smoothstep } from 'three/tsl'

export const stripe = (s: any) => sin(s).mul(0.5).add(0.5)

export const shade3 = (g: any, dark: string, mid: string, light: string) => {
        const lo = mix(color(dark), color(mid), smoothstep(0.0, 0.55, g))
        return mix(lo, color(light), smoothstep(0.55, 1.0, g))
}
