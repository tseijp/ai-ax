import type { Item } from '../utils/atoms'
export const COLS = 35
export const ROWS = 50
export const CELL = 27
export const GUTTER = 36
export const HEAD = 23
export const defaultSpan: Record<string, number> = { text: 4, number: 2, select: 3, multi: 4, radio: 3, date: 3, datetime: 4, time: 2, check: 2, link: 4, percent: 2, yen: 3, lookup: 3, created: 4, updated: 4 }
export const spanOf = (kind: string, width?: number) => Math.max(1, Math.min(12, Math.round(width ?? defaultSpan[kind] ?? 3)))
export const letterOf = (i: number): string => (i < 26 ? String.fromCharCode(65 + i) : letterOf(Math.floor(i / 26) - 1) + String.fromCharCode(65 + (i % 26)))
export const indexOf = (letter: string): number => letter.toUpperCase().split('').reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0) - 1
export const letters = Array.from({ length: COLS }, (_, i) => letterOf(i))
export const addRowLabel = '行を追加'
export const addChartLabel = 'グラフ行を追加'
export const csvAccept = '.csv,text/csv'
export const insertColLabel = '列を追加'
export const removeColLabel = '列を削除'
export const removeColAsk = 'この列と入力済みの値を削除しますか'
export const optionsAsk = '選択肢 (カンマ区切り)'
export const nameAsk = '列名'
export const colMenu = (hasKind: boolean): Item[] => [
        { id: 'sort-asc', label: '昇順で並べ替え' },
        { id: 'sort-desc', label: '降順で並べ替え' },
        { id: 'group', label: 'この列でグループ表示', top: true },
        { id: 'filter', label: 'この列で絞り込み' },
        ...(hasKind ? [{ id: 'kind', label: '列の種類', top: true }, { id: 'options', label: '選択肢を編集' }, { id: 'rename', label: '列名を変更' }] : []),
        { id: 'insert', label: '右に列を挿入', top: true },
        { id: 'remove', label: '列を削除' },
]
export const rowMenu: Item[] = [
        { id: 'insert', label: '下に行を挿入' },
        { id: 'remove', label: '行を削除' },
        { id: 'clear', label: '行をクリア', top: true },
]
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
export const rowLabel = '行'
export const colLabel = '列'
export const sortLabel = '並べ替え'
export const groupLabel = '行'
export const noColsLabel = '列がありません'
export const noValuesLabel = '値がありません'
