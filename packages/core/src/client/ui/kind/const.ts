import type { Item } from '../atoms'
export const kindMenu: Item[] = [
        { id: 'text', label: '文字列' },
        { id: 'number', label: '数値' },
        { id: 'select', label: 'ドロップダウン' },
        { id: 'multi', label: '複数選択' },
        { id: 'radio', label: 'ラジオボタン' },
        { id: 'check', label: 'チェックボックス' },
        { id: 'date', label: '日付' },
        { id: 'datetime', label: '日時' },
        { id: 'time', label: '時刻' },
        { id: 'link', label: 'リンク' },
        { id: 'percent', label: 'パーセント' },
        { id: 'yen', label: '金額' },
]
export const kindLabel: Record<string, string> = Object.fromEntries(kindMenu.map((m) => [m.id, m.label]))
export const choosy = (kind: string) => kind === 'select' || kind === 'multi' || kind === 'radio'
export const numeric = (kind: string) => kind === 'number' || kind === 'yen' || kind === 'percent'
export const dated = (kind: string) => kind === 'date' || kind === 'datetime'
export const chipHues = ['#e8f0fe', '#fce8e6', '#e6f4ea', '#fef7e0', '#f3e8fd', '#e0f7fa', '#fff3e0', '#f1f1f1']
export const chipInks = ['#1967d2', '#c5221f', '#188038', '#b06000', '#8430ce', '#00838f', '#e65100', '#5f6368']
export const hueOf = (value: string, options: string[] = []) => {
        const at = options.indexOf(value)
        const i = at >= 0 ? at % chipHues.length : Array.from(value).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % chipHues.length, 0)
        return { bg: chipHues[i], ink: chipInks[i] }
}
export const blankLabel = '（空白）'
