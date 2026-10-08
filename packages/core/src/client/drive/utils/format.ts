import { GB, KB, MB, QUOTA } from '../const'
import type { Storage } from '../types'
const pad = (n: number) => String(n).padStart(2, '0')
export const stamp = (iso: string | number | Date): string => {
        const at = new Date(iso)
        const now = new Date()
        if (at.toDateString() === now.toDateString()) return `${at.getHours()}:${pad(at.getMinutes())}`
        if (at.getFullYear() === now.getFullYear()) return `${at.getMonth() + 1}月${at.getDate()}日`
        return `${at.getFullYear()}/${pad(at.getMonth() + 1)}/${pad(at.getDate())}`
}
export const sizeOf = (bytes: number): string => {
        if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`
        if (bytes >= KB) return `${Math.round(bytes / KB)} KB`
        return `${bytes} B`
}
export const usageOf = (bytes: number): string => {
        if (bytes >= GB) return `${(bytes / GB).toFixed(2)} GB`
        return `${Math.round(bytes / MB)} MB`
}
export const usage = (bytes: number): Storage => ({ used: bytes / MB, total: QUOTA, text: `15 GB 中 ${usageOf(bytes)} を使用` })
export const unique = (name: string, taken: Set<string>): string => {
        if (!taken.has(name)) return name
        const dot = name.lastIndexOf('.')
        const stem = dot > 0 ? name.slice(0, dot) : name
        const ext = dot > 0 ? name.slice(dot) : ''
        let n = 1
        while (taken.has(`${stem}(${n})${ext}`)) n++
        return `${stem}(${n})${ext}`
}
