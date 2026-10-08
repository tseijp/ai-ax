import { icons } from './icons'
import { unpinLabel } from './const'
import type { Item } from '../../share/atoms/types'
import type { Entry } from '../types'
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
