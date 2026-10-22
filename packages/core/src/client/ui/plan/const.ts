import type { Item } from '../atoms'
export const HOUR = 48
export const viewMenu: Item[] = [
        { id: 'day', label: '一日' },
        { id: 'week', label: '一週間' },
        { id: 'month', label: '一ヶ月' },
]
export const todayItem: Item = { id: 'today', label: '今日へ移動' }
export const moreLabel = (n: number) => `他 ${n} 件`
