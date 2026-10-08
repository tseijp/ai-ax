import { icons } from './icons'
import { mute } from '../../share/atoms/const'
import type { Item } from '../../share/atoms/types'
import type { Entry } from '../types'
import type { ChipDef, Kind, NavLink } from './types'
export const upgradeLabel = 'アップグレード'
export const upgradeUrl = 'https://stripe.com'
export const storageName = 'STORAGE'
export const folderAsk = '新しいフォルダ'
export const folderDefault = '無題のフォルダ'
export const renameAsk = '名前を変更'
export const rootCrumb = 'マイドライブ'
export const trashCrumb = 'ゴミ箱'
export const bandLabel = 'テンプレート'
export const searchLabel = '検索'
export const emptyLabel = 'ファイルがありません'
export const unpinLabel = 'ピン留めを解除'
export const cardCount = 4
export const side = { row: 36, indent: 20, slot: 20, icon: 20, gap: 8, brand: 22, width: 233 }
export const grid = { card: 200, suggest: 264 }
export const uploadMax = 104857600
export const uploadAlert = 'ファイルサイズが大きすぎます (上限 100 MB)'
export const zones = 'tree list item suggest'
export const links: Record<string, Partial<NavLink>> = {
        '': { icon: icons.home, label: 'ホーム' },
        recent: { icon: icons.schedule, label: '最近使用したファイル' },
        trash: { icon: icons.deleteIcon, label: 'ゴミ箱' },
        storage: { icon: icons.cloud, label: '保存容量' },
}
export const kinds: Record<string, Kind> = {
        folder: { icon: icons.folder, color: mute },
        pdf: { icon: icons.pictureAsPdf, color: '#EA4335' },
        mp4: { icon: icons.movie, color: '#EA4335' },
        jpg: { icon: icons.image, color: '#EA4335' },
        xlsx: { icon: icons.table, color: '#33A854' },
        file: { icon: icons.description, color: mute },
}
export const pageTitles: Record<string, string> = { settings: '設定', help: 'ヘルプ', shortcuts: 'キーボードショートカット' }
export const chips: ChipDef[] = [
        { id: 'kind', label: '種類' },
        { id: 'user', label: 'ユーザー' },
        { id: 'updated', label: '最終更新' },
        { id: 'ext', label: '拡張子' },
]
export const userMenu: Item[] = [
        { id: 'mine', label: '自分がオーナー' },
        { id: 'others', label: '自分以外がオーナー' },
]
const year = new Date().getFullYear()
export const updatedMenu: Item[] = [
        { id: 'today', label: '今日' },
        { id: 'week', label: '過去 7 日間' },
        { id: 'month', label: '過去 30 日間' },
        { id: 'year', label: `今年 (${year})` },
        { id: 'last-year', label: `去年 (${year - 1})` },
]
export const heads = [
        { id: 'name', label: 'File name', grow: 579 },
        { id: 'owner', label: 'Uploaded by', grow: 221 },
        { id: 'date', label: 'Last modified', grow: 107 },
]
export const views = [
        { id: 'list', icon: icons.viewList },
        { id: 'item', icon: icons.gridView },
]
export const settingRows: Item[] = [
        { id: 'band', label: 'テンプレートを表示' },
        { id: 'bar', label: 'left bar を表示' },
]
export const shortcutRows = [
        { keys: '↑ ↓', label: '一覧の行を移動' },
        { keys: 'Enter', label: 'ファイルを開く' },
        { keys: 'Mod + Z', label: '元に戻す' },
        { keys: 'Mod + Shift + Z', label: 'やり直す' },
        { keys: 'Delete', label: 'ゴミ箱に移動' },
]
export const infoOf = (e: Entry) => `${e.name}\n場所: /${e.parent}\n種類: ${e.kind}\nサイズ: ${e.size}\n更新: ${e.date}`
