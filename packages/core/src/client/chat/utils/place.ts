import { useEffect } from 'react'
import { setAtom } from '../../share/react'
import { dragEvent } from '../../share/gesture/drag'
import { vec2 } from '../../share/gesture/vec'
import { box } from '../const'
import { chatPosAtom } from '../atoms'
import type { DragState } from '../../share/gesture/drag'
let base = [0, 0, 28, 28]
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi))
const measure = () => {
        const [x, y] = chatPosAtom.value
        const rect = (chatDrag.target as HTMLElement).getBoundingClientRect()
        base = [rect.left - x, rect.top - y, rect.width, rect.height]
}
const place = () => {
        const x = clamp(chatDrag.offset[0], -base[0], window.innerWidth - base[2] - base[0])
        const y = clamp(chatDrag.offset[1], -base[1], window.innerHeight - base[3] - base[1])
        vec2(x, y, chatDrag.offset)
        setAtom(chatPosAtom, [x, y])
}
export const chatDrag: DragState = dragEvent(() => {
        if (chatDrag.isDragStart) measure()
        place()
})
export const resetChat = () => {
        vec2(0, 0, chatDrag.offset)
        setAtom(chatPosAtom, [0, 0])
}
const fitChat = () => {
        const el = chatDrag.target as HTMLElement | null
        if (!el || !el.isConnected) return
        measure()
        place()
}
export const useChatFit = () => {
        useEffect(() => {
                fitChat()
                window.addEventListener('resize', fitChat)
                return () => window.removeEventListener('resize', fitChat)
        }, [])
}
export const chatLeft = (x: number) => `calc(max(${box.left}px, 100vw - ${box.w + box.left}px) + ${x}px)`
export const chatTop = (y: number) => box.top + y
export const chatHeight = (y: number) => `max(${box.minH}px, min(calc(100dvh - ${box.top + box.left}px), calc(100dvh - ${box.top + box.bottom + y}px)))`
