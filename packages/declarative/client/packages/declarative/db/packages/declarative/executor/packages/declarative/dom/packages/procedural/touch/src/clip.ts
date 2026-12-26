import { createReader, htmlOf, slicedOf, tableOf } from '@ai-ax/client-db-executor-dom-touch-ink'
import type { Mark } from '@ai-ax/client-db-executor-dom-touch-ink'

const _TYPES = ['text/plain', 'text/html']

const _WIDE: Record<string, string> = { '255,254': 'utf-16le', '254,255': 'utf-16be' }

const _LOCAL: Record<string, string> = { ja: 'shift_jis', ko: 'euc-kr', zh: 'gb18030' }

export const readText = async (file: File) => {
        const bytes = await file.arrayBuffer()
        const read = (name: string) => new TextDecoder(name).decode(bytes)
        const text = read(_WIDE[String(new Uint8Array(bytes.slice(0, 2)))] ?? 'utf-8')
        return text.includes('\uFFFD') && !text.includes('\0') ? read(_LOCAL[navigator.language.slice(0, 2)] ?? 'windows-1252') : text
}

export const clipped = (found: Promise<{ text: string; rows: any[][]; looks: any[][] } | null>) => {
        const made = found.then((it) => it ?? Promise.reject(new Error('none')))
        const parts = {
                'text/plain': made.then(({ text }) => new Blob([text], { type: 'text/plain' })),
                'text/html': made.then(({ rows, looks }) => new Blob([tableOf(rows, looks)], { type: 'text/html' })),
        }
        const done = globalThis.navigator?.clipboard?.write?.([new ClipboardItem(parts)])
        void Promise.all([...Object.values(parts), done]).catch(() => {})
}

export const copied = (e: any, held: { text: string; marks: Mark[] }, range: [number, number]) => {
        const { text, marks } = slicedOf(held.text, held.marks, ...range)
        if (!text) return
        e.preventDefault()
        const made = [text, htmlOf(text, marks)]
        _TYPES.forEach((type, at) => e.clipboardData.setData(type, made[at]))
        if (e.type === 'cut') document.execCommand('delete')
}

export const givenOf = (e: any) => {
        const [text, html] = _TYPES.map((type) => e.clipboardData.getData(type))
        return { text, looks: html ? createReader(html).table() : null }
}

export const richOf = (e: any) => {
        const html = e.clipboardData.getData(_TYPES[1])
        const found = html ? createReader(html).body() : null
        return found?.marks.length ? found : null
}
