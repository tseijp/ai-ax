import type { Item } from '../utils/atoms'
export const HOUR = 48
export const viewMenu: Item[] = [
        { id: 'day', label: '一日' },
        { id: 'week', label: '一週間' },
        { id: 'month', label: '一ヶ月' },
]
export const todayItem: Item = { id: 'today', label: '今日へ移動' }
export const moreLabel = (n: number) => `他 ${n} 件`
export const tones = ['#1967d2', '#c5221f', '#188038', '#b06000', '#8430ce', '#00838f', '#e65100', '#5f6368']
export const toneOf = (name: string) => tones[Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % tones.length, 0)]
