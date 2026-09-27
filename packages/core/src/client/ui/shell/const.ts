import { cloud, deleteIcon, help, keyboard, redoIcon, settings, sync, undoIcon, visibilityOff } from './icons'
import type { Item } from '../share/types'
export const storageName = 'STORAGE'
export const upgradeLabel = 'アップグレード'
export const upgradeUrl = 'https://stripe.com'
export const emptyTrashAsk = 'ゴミ箱を空にしますか？中のアイテムは完全に削除されます'
export const storageMenu: Item[] = [
        { id: 'manage', icon: cloud, label: '保存容量を管理' },
        { id: 'empty', icon: deleteIcon, label: 'ゴミ箱を空にする' },
        { id: 'refresh', icon: sync, label: '使用状況を更新' },
]
export const pageMenu: Item[] = [
        { id: 'undo', icon: undoIcon, label: '直前の操作を元に戻す' },
        { id: 'redo', icon: redoIcon, label: '最後に元に戻した操作をやり直す' },
        { id: 'settings', icon: settings, label: '設定', top: true },
        { id: 'help', icon: help, label: 'ヘルプ' },
        { id: 'shortcuts', icon: keyboard, label: 'キーボードショートカット' },
]
export const spMenu: Item[] = pageMenu.slice(2).map((m) => ({ ...m, top: false }))
export const bandIcon = visibilityOff
export const moreItems = (on: boolean, label: string, items: Item[]): Item[] => [{ id: 'band', icon: bandIcon, label: on ? `すべての${label}を非表示` : `すべての${label}を表示` }, ...items.map((m, i) => (i === 0 ? { ...m, top: true } : m))]
