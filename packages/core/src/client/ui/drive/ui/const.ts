import { icons } from './icons'
import { mute } from '../../atoms'
import type { Item } from '../../atoms'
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

/**
 * menus const
 */
export const storageMenu: Item[] = [
        { id: 'manage', icon: icons.cloud, label: '保存容量を管理' },
        { id: 'empty', icon: icons.deleteIcon, label: 'ゴミ箱を空にする' },
        { id: 'refresh', icon: icons.sync, label: '使用状況を更新' },
]
export const pageMenu: Item[] = [
        { id: 'undo', icon: icons.undoIcon, label: '直前の操作を元に戻す' },
        { id: 'redo', icon: icons.redoIcon, label: '最後に元に戻した操作をやり直す' },
        { id: 'settings', icon: icons.settings, label: '設定', top: true },
        { id: 'help', icon: icons.help, label: 'ヘルプ' },
        { id: 'shortcuts', icon: icons.keyboard, label: 'キーボードショートカット' },
]
export const moreItems = (on: boolean, label: string): Item[] => [{ id: 'band', icon: icons.visibilityOff, label: on ? `すべての${label}を非表示` : `すべての${label}を表示` }, ...pageMenu.map((m, i) => (i === 0 ? { ...m, top: true } : m))]
export const homeMenu: Item[] = [
        { id: 'folder', icon: icons.createNewFolder, label: '新しいフォルダ' },
        { id: 'upload', icon: icons.uploadFile, label: 'ファイルのアップロード', top: true },
        { id: 'upload-folder', icon: icons.driveFolderUpload, label: 'フォルダのアップロード' },
]
const treeFolderMenu: Item[] = [
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        { id: 'folder', icon: icons.createNewFolder, label: '新しいフォルダ' },
        { id: 'upload', icon: icons.uploadFile, label: 'ファイルのアップロード', top: true },
        { id: 'upload-folder', icon: icons.driveFolderUpload, label: 'フォルダのアップロード' },
        { id: 'info', icon: icons.info, label: 'フォルダ情報', top: true },
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動' },
]
const treeFileMenu: Item[] = [
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        { id: 'download', icon: icons.download, label: 'ダウンロード' },
        { id: 'info', icon: icons.info, label: 'ファイル情報', top: true },
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動' },
        { id: 'pin', icon: icons.keep, label: 'ピン留めする' },
]
const trashMenu: Item[] = [
        { id: 'purge', icon: icons.deleteIcon, label: '完全に削除' },
        { id: 'restore', icon: icons.restoreFromTrash, label: '復元' },
]
const fileMenu: Item[] = [
        { id: 'open', icon: icons.openInNew, label: 'アプリで開く' },
        { id: 'download', icon: icons.download, label: 'ダウンロード' },
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        { id: 'info', icon: icons.info, label: 'ファイル情報', top: true },
        { id: 'pin', icon: icons.keep, label: 'ピン留めする' },
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動', top: true },
]
const folderMenu: Item[] = fileMenu.filter((m) => m.id !== 'open').map((m, i) => (i === 0 ? { ...m, top: false } : m))
const pinLabel = (e: Entry) => (m: Item) => (m.id === 'pin' && e.pinned ? { ...m, label: unpinLabel } : m)
export const treeMenuOf = (e: Entry): Item[] => {
        if (e.trashed) return trashMenu
        if (e.kind.startsWith('folder')) return treeFolderMenu
        return treeFileMenu.map(pinLabel(e))
}
export const rowMenuOf = (e: Entry): Item[] => {
        if (e.trashed) return trashMenu
        return (e.kind.startsWith('folder') ? folderMenu : fileMenu).map(pinLabel(e))
}
