import { icons } from './icons'
import type { Item } from '../share/types'
import type { Entry } from '../drive/types'
export const storageName = 'STORAGE'
export const upgradeLabel = 'アップグレード'
export const upgradeUrl = 'https://stripe.com'
export const emptyTrashAsk = 'ゴミ箱を空にしますか？中のアイテムは完全に削除されます'
export const folderAsk = '新しいフォルダ'
export const folderDefault = '無題のフォルダ'
export const renameAsk = '名前を変更'
export const rootTitle = 'All files'
export const unpinLabel = 'ピン留めを解除'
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
export const spMenu: Item[] = pageMenu
export const bandIcon = icons.visibilityOff
export const moreItems = (on: boolean, label: string, items: Item[]): Item[] => [{ id: 'band', icon: bandIcon, label: on ? `すべての${label}を非表示` : `すべての${label}を表示` }, ...items.map((m, i) => (i === 0 ? { ...m, top: true } : m))]
export const homeMenu: Item[] = [
        { id: 'folder', icon: icons.createNewFolder, label: '新しいフォルダ' },
        { id: 'upload', icon: icons.uploadFile, label: 'ファイルのアップロード', top: true },
        { id: 'upload-folder', icon: icons.driveFolderUpload, label: 'フォルダのアップロード' },
]
export const treeFolderMenu: Item[] = [
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        { id: 'folder', icon: icons.createNewFolder, label: '新しいフォルダ' },
        { id: 'upload', icon: icons.uploadFile, label: 'ファイルのアップロード', top: true },
        { id: 'upload-folder', icon: icons.driveFolderUpload, label: 'フォルダのアップロード' },
        { id: 'info', icon: icons.info, label: 'フォルダ情報', top: true },
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動' },
]
export const treeFileMenu: Item[] = [
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        { id: 'download', icon: icons.download, label: 'ダウンロード' },
        { id: 'info', icon: icons.info, label: 'ファイル情報', top: true },
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動' },
        { id: 'pin', icon: icons.keep, label: 'ピン留めする' },
]
export const trashMenu: Item[] = [
        { id: 'purge', icon: icons.deleteIcon, label: '完全に削除' },
        { id: 'restore', icon: icons.restoreFromTrash, label: '復元' },
]
export const pinLabel = (e: Entry) => (m: Item) => (m.id === 'pin' && e.pinned ? { ...m, label: unpinLabel } : m)
export const treeMenuOf = (e: Entry): Item[] => {
        if (e.trashed) return trashMenu
        if (e.kind.startsWith('folder')) return treeFolderMenu
        return treeFileMenu.map(pinLabel(e))
}
export interface LeafInput {
        extra?: Item[]
        pinned?: boolean
        copy?: boolean
        pin?: boolean
}
export const leafMenu = ({ extra = [], pinned = false, copy = true, pin = true }: LeafInput = {}): Item[] => [
        { id: 'rename', icon: icons.edit, label: '名前を変更' },
        ...(copy ? [{ id: 'copy', icon: icons.description, label: 'コピーを作成' }] : []),
        ...extra,
        ...(pin ? [{ id: 'pin', icon: pinned ? icons.keepFill : icons.keep, label: pinned ? unpinLabel : 'ピン留めする' }] : []),
        { id: 'remove', icon: icons.deleteIcon, label: 'ゴミ箱に移動', top: true },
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
export const pageTitles: Record<string, string> = { settings: '設定', help: 'ヘルプ', shortcuts: 'キーボードショートカット' }
export const pageModes = Object.keys(pageTitles)
export const infoOf = (e: Entry) => `${e.name}\n場所: /${e.parent}\n種類: ${e.kind}\nサイズ: ${e.size}\n更新: ${e.date}`
export const titleOf = (folder: string) => (folder === '' ? rootTitle : (folder.split('/').pop() ?? rootTitle))
