import { createFileDrag, createFileDrop } from '../gesture'
import { stop } from '../share/icon'
import { uploadAlert, uploadMax } from '../share/const'
import { config as drive } from '../drive/config'
import { storeFiles } from '../drive/acts'
import { gotoFile } from '../drive/intent'
import { folderAsk, folderDefault, infoOf, renameAsk } from './const'
import { atPoint, closeDrawer, noPoint } from './clicks'
import { isDrawerOpen } from './atoms'
import type { Entry } from '../drive/types'
import type { Item } from '../share/types'
export interface ShellNames {
        menu: string
        setMenu: string
        open: string
}
export interface ShellInput {
        names?: Partial<ShellNames>
        onClose?: () => void
}
const NAMES: ShellNames = { menu: 'shellMenu', setMenu: 'set_shell_menu', open: 'open_entry' }
const inControl = (ev: any) => !!ev.target?.closest?.('button, a, input, label')
export const createShell = (ai: any, input: ShellInput = {}) => {
        const names = { ...NAMES, ...input.names }
        const menu = () => ai[names.menu] as string
        const setMenu = (id: string) => ai[names.setMenu]({ id })
        const isFolderMode = () => ai.mode === '' && ai.folder !== ''
        const target = () => (isFolderMode() ? (ai.folder as string) : '')
        const closeShell = () => {
                if (menu() !== '') void setMenu('')
                if (isDrawerOpen()) closeDrawer()
                input.onClose?.()
        }
        const press = (e: any) => {
                stop(e)
                if (menu() !== '') void setMenu('')
                input.onClose?.()
        }
        const flip = (id: string) => (e: any) => {
                stop(e)
                noPoint()
                input.onClose?.()
                void setMenu(menu() === id ? '' : id)
        }
        const context = (id: string) => (e: any) => {
                e.preventDefault()
                stop(e)
                atPoint(e)
                void setMenu(id)
        }
        const foldTree = (path: string) => (e: any) => {
                stop(e)
                void ai.toggle_tree({ path })
        }
        const treeClick = (path: string) => () => {
                closeShell()
                void ai.open_folder({ path })
        }
        const goMode = (mode: string) => () => {
                closeShell()
                void ai.set_mode({ mode })
        }
        const openFile = (e: Entry) => (ev: any) => {
                if (inControl(ev) || e.trashed) return
                if (e.kind.startsWith('folder')) return void ai.open_folder({ path: e.id })
                void ai[names.open]({ id: e.id })
        }
        const pickFile = (e: Entry) => () => {
                closeShell()
                if (e.kind === drive.self) return gotoFile(e.id)
                void ai.open_folder({ path: e.parent })
        }
        const askName = (current: string) => window.prompt(renameAsk, current)
        const makeFolder = async (parent: string, enter: boolean) => {
                const name = window.prompt(folderAsk, folderDefault)
                if (!name) return
                const e = await ai.create_file({ kind: 'folder', name, parent })
                if (enter) void ai.open_folder({ path: e.id })
        }
        const uploadInto = async (parent: string, enter: boolean) => {
                await ai.upload_file({ parent })
                if (enter && !isFolderMode()) void ai.open_folder({ path: '' })
        }
        const uploadTree = async (parent: string, enter: boolean) => {
                const out = await ai.upload_folder({ parent })
                if (enter && typeof out === 'object') void ai.open_folder({ path: out.folder })
        }
        const pickHome = (m: Item) => {
                closeShell()
                if (m.id === 'folder') return void makeFolder(target(), true)
                if (m.id === 'upload') return void uploadInto(target(), true)
                if (m.id === 'upload-folder') return void uploadTree(target(), true)
        }
        const pickRow = (e: Entry) => (m: Item) => {
                closeShell()
                if (m.id === 'open') return void ai[names.open]({ id: e.id })
                if (m.id === 'rename') return void renameRow(e)
                if (m.id === 'folder') return void makeFolder(e.id, false)
                if (m.id === 'upload') return void uploadInto(e.id, false)
                if (m.id === 'upload-folder') return void uploadTree(e.id, false)
                if (m.id === 'download') return void ai.download_file({ id: e.id })
                if (m.id === 'info') return void window.alert(infoOf(e))
                if (m.id === 'pin') return void ai.toggle_pin({ id: e.id })
                if (m.id === 'remove' || m.id === 'purge') return void ai.remove_file({ id: e.id })
                if (m.id === 'restore') return void ai.restore_file({ id: e.id })
        }
        const renameRow = (e: Entry) => {
                const name = window.prompt(renameAsk, e.name)
                if (name) void ai.rename_file({ id: e.id, name })
        }
        const pickStorage = (m: Item) => {
                closeShell()
                if (m.id === 'manage') return void ai.set_mode({ mode: 'storage' })
                if (m.id === 'empty') return void ai.empty_trash({})
                if (m.id === 'refresh') return void ai.sync_files({})
        }
        const grab = createFileDrag((id, dir) => {
                if (id.startsWith(`${drive.trash}/`)) return
                if (dir === drive.trash) return void ai.remove_file({ id })
                void ai.move_file({ id, dir })
        })
        const drop = createFileDrop(
                'os',
                async (items, dir) => {
                        if (items.some((x) => (x.file?.size ?? 0) > uploadMax)) return void window.alert(uploadAlert)
                        await storeFiles(ai, items, dir)
                        void ai.sync_files({})
                },
                () => ai.mode !== 'trash',
        )
        return { closeShell, press, flip, context, foldTree, treeClick, goMode, openFile, pickFile, askName, pickHome, pickRow, pickStorage, grab, drop, target, isFolderMode }
}
export type Shell = ReturnType<typeof createShell>
