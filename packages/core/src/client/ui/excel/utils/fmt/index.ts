import { numeric } from '../../const'
export const isNum = (v: string) => v.trim() !== '' && !Number.isNaN(Number(v.replace(/[,¥%]/g, '')))
export const toNum = (v: string) => Number(String(v).replace(/[,¥%]/g, '')) || 0
export const fmt = (kind: string, v: string): string => {
        if (v === '' || v === undefined || v === null) return ''
        if (kind === 'number' && isNum(v)) return toNum(v).toLocaleString('ja-JP')
        if (kind === 'yen' && isNum(v)) return `¥${toNum(v).toLocaleString('ja-JP')}`
        if (kind === 'percent' && isNum(v)) return `${toNum(v)}%`
        if (kind === 'date') return v.length >= 10 ? v.slice(5, 10).replace('-', '/') : v
        if (kind === 'datetime') return v.replace('T', ' ').slice(0, 16)
        if (kind === 'check') return v === 'true' ? '✓' : ''
        return v
}
export const alignOf = (kind: string): 'left' | 'right' | 'center' => (numeric(kind) ? 'right' : kind === 'check' || kind === 'date' ? 'center' : 'left')
export const compare = (kind: string, a: string, b: string): number => {
        if (numeric(kind) && (isNum(a) || isNum(b))) return toNum(a) - toNum(b)
        if (a === '' && b !== '') return 1
        if (b === '' && a !== '') return -1
        return a.localeCompare(b, 'ja')
}
export const parts = (v: string): string[] => v.split(',').map((x) => x.trim()).filter(Boolean)
