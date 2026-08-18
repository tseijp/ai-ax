import gsap from 'gsap'
import { cellToWorld } from './model'
export const animateMove = (obj: any, from: number) => {
        if (!obj) return
        const [fx, , fz] = cellToWorld(from)
        const { x, y, z } = obj.position
        obj.position.x = fx
        obj.position.z = fz
        gsap.to(obj.position, { x, z, duration: 0.32, ease: 'power2.inOut' })
        gsap.to(obj.position, { y: y + 0.018, duration: 0.16, yoyo: true, repeat: 1, ease: 'sine.out' })
}
export const animateDrop = (obj: any) => {
        if (!obj) return
        const y = obj.position.y
        obj.position.y = y + 0.05
        gsap.to(obj.position, { y, duration: 0.28, ease: 'power3.in' })
}
