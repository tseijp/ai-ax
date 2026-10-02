import { createFileDrag, createFileDrop } from '../gesture'
import { stop } from '../share/icon'
import { uploadAlert, uploadMax } from '../share/const'
import { config as drive } from '../drive/config'
import { storeFiles } from '../drive/acts'
import { gotoFile } from '../drive/intent'
import { fileOf, urlOf } from '../drive/route'
import { folderAsk, folderDefault, infoOf, renameAsk } from './const'
import { atPoint, closeDrawer, noPoint, openDrawer } from './clicks'
import { isDrawerOpen } from './atoms'
import type { Entry } from '../drive/types'
import type { Item } from '../share/types'
export interface ShellNames {
        menu: string
        setMenu: string
        open: string
}
export interface Intent {
        name: string
        input?: object
}
export interface ShellInput {
        names?: Partial<ShellNames>
        onClose?: () => void
        create?: string
        createId?: string
        intents?: Record<string, Intent>
        insert?: (m: Item) => void
        fallback?: (m: Item) => Intent | undefined
        onPage?: (m: Item) => boolean
}
const NAMES: ShellNames = { menu: 'shellMenu', setMenu: 'set_shell_menu', open: 'open_entry' }
const inControl = (ev: any) => !!ev.target?.closest?.('button, a, input, label')
export const createShell = (ai: any, input: ShellInput = {}) => {
        const names = { ...NAMES, ...input.names }
        const menu = () => ai[names.menu] as string
        const setMenu = (id: string) => ai[names.setMenu]({ id })
        const isEdit = () => fileOf() !== ''
        const isFolderMode = () => !isEdit() && ai.mode === '' && ai.folder !== ''
        const toFolder = (path: string) => (isEdit() ? void (location.href = urlOf('', path)) : void ai.open_folder({ path }))
        const toMode = (mode: string) => (isEdit() ? void (location.href = urlOf(mode, '')) : void ai.set_mode({ mode }))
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
                toFolder(path)
        }
        const goMode = (mode: string) => () => {
                closeShell()
                toMode(mode)
        }
        const openFile = (e: Entry) => (ev: any) => {
                if (inControl(ev) || e.trashed) return
                if (e.kind.startsWith('folder')) return toFolder(e.id)
                void ai[names.open]({ id: e.id })
        }
        const pickFile = (e: Entry) => () => {
                closeShell()
                if (e.kind === drive.self) return gotoFile(e.id)
                toFolder(e.parent)
        }
        const askName = (current: string) => window.prompt(renameAsk, current)
        const makeFolder = async (parent: string, enter: boolean) => {
                const name = window.prompt(folderAsk, folderDefault)
                if (!name) return
                const e = await ai.create_file({ kind: 'folder', name, parent })
                if (enter) toFolder(e.id)
        }
        const uploadInto = async (parent: string, enter: boolean) => {
                await ai.upload_file({ parent })
                if (enter && !isFolderMode()) toFolder('')
        }
        const uploadTree = async (parent: string, enter: boolean) => {
                const out = await ai.upload_folder({ parent })
                if (enter && typeof out === 'object') toFolder(out.folder)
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
                if (m.id === 'manage') return toMode('storage')
                if (m.id === 'empty') return void ai.empty_trash({})
                if (m.id === 'refresh') return void ai.sync_files({})
        }
        const pickInsert = (m: Item) => {
                closeShell()
                if (!input.create) return input.insert?.(m)
                if (m.id === input.createId) return void ai[input.create]({ parent: target() })
                if (isEdit()) return input.insert?.(m)
                const then = input.intents?.[m.id] ?? input.fallback?.(m)
                void ai[input.create]({ parent: target(), then: then?.name, input: then?.input })
        }
        const pickCard = (c: Item & { menu?: boolean }) => (e: any) => {
                if (c.menu || c.id === 'new') return flip('create')(e)
                pickInsert(c)
        }
        const pickPage = (m: Item) => {
                closeShell()
                if (input.onPage?.(m)) return
                if (m.id === 'band') return void ai.toggle_band()
                if (m.id === 'undo') return void ai.undo({})
                if (m.id === 'redo') return void ai.redo({})
                toMode(m.id)
        }
        const flipSetting = (id: string) => (id === 'band' ? void ai.toggle_band() : void ai.toggle_bar())
        const pickChip = (chip: string, value: string) => (m: Item) => {
                closeShell()
                void ai.set_chip({ chip, value: m.id === value ? '' : m.id })
        }
        const clearChip = (chip: string) => (e: any) => {
                stop(e)
                void ai.set_chip({ chip, value: '' })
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
        return { closeShell, press, flip, context, foldTree, treeClick, goMode, openFile, pickFile, askName, pickHome, pickRow, pickStorage, pickInsert, pickCard, pickPage, flipSetting, pickChip, clearChip, openDrawer, grab, drop, target, isFolderMode, isEdit }
}
export type Shell = ReturnType<typeof createShell>
