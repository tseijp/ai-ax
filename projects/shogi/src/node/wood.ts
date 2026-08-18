import { color, mix, mx_fractal_noise_float, mx_noise_float, sin, smoothstep, vec3 } from 'three/tsl'

export const warpNoise = (p: any, fx: number, fy: number, fz: number, octaves: number, amp: number) =>
        mx_fractal_noise_float(p.mul(vec3(fx, fy, fz)), octaves, 2.1, 0.55, amp)

export const softNoise = (p: any, freq: number) => mx_noise_float(p.mul(freq), 0.5, 0.5)

export const stripe = (s: any) => sin(s).mul(0.5).add(0.5)

export const shade3 = (g: any, dark: string, mid: string, light: string) => {
        const lo = mix(color(dark), color(mid), smoothstep(0.0, 0.55, g))
        return mix(lo, color(light), smoothstep(0.55, 1.0, g))
}
