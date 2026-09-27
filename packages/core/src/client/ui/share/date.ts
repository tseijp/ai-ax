import { GB, KB, MB } from './const'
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
export const ago = (at: string | number): string => {
        const s = Math.max(0, (Date.now() - new Date(at).getTime()) / 1000)
        if (s < 60) return 'たった今'
        if (s < 3600) return `${Math.floor(s / 60)} 分前`
        if (s < 86400) return `${Math.floor(s / 3600)} 時間前`
        return `${Math.floor(s / 86400)} 日前`
}
export const unique = (name: string, taken: Set<string>): string => {
        if (!taken.has(name)) return name
        const dot = name.lastIndexOf('.')
        const stem = dot > 0 ? name.slice(0, dot) : name
        const ext = dot > 0 ? name.slice(dot) : ''
        let n = 1
        while (taken.has(`${stem}(${n})${ext}`)) n++
        return `${stem}(${n})${ext}`
}
