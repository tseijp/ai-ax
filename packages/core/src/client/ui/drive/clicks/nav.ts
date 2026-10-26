import { notice, stop } from '../../utils/atoms'
import * as drive from '../utils/model'
import { isDrive } from '../utils/url'
import { createOver } from '../utils/over'
import { createFileDrag } from '../utils/drag'
import { createFileDrop } from '../utils/drop'
import { uploadAlert, uploadMax } from '../const'
import { createFiles } from '../utils/files'
import { storeFiles } from './files'
import type { Entry, ShellInput } from '../types'
import type { Item } from '../../utils/atoms'
import type { Atoms } from '../atoms'
import type { Boot } from '../boot'
const inControl = (ev: any) => !!ev.target?.closest?.('button, a, input, label')
export const createNav = (ai: any, input: ShellInput, blank: string, boot: Boot, atoms: Atoms) => {
        const menu = () => ai.shellMenu as string
        const setMenu = (id: string) => ai.set_shell_menu({ id })
        const isEdit = () => !!ai.file
        const isFolderMode = () => ai.mode === '' && ai.folder !== ''
        const isListed = () => ai.mode !== '' && isDrive(ai.mode)
        const toFolder = (path: string) => void boot.go({ folder: path })
        const toMode = (mode: string) => void boot.go({ mode })
        const closeShell = () => {
                if (menu() !== '') void setMenu('')
                if (atoms.isDrawerOpen()) atoms.closeDrawer()
                input.onClose?.()
        }
        const press = (e: any) => {
                stop(e)
                if (menu() !== '') void setMenu('')
                input.onClose?.()
        }
        const flip = (id: string) => (e: any) => {
                stop(e)
                atoms.noPoint()
                input.onClose?.()
                void setMenu(menu() === id ? '' : id)
        }
        const context = (id: string) => (e: any) => {
                e.preventDefault()
                stop(e)
                atoms.atPoint(e)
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
        const goBack = () => {
                closeShell()
                void boot.back()
        }
        const openFile = (e: Entry) => (ev: any) => {
                if (inControl(ev) || e.trashed) return
                if (e.kind.startsWith('folder')) return toFolder(e.id)
                void ai.open_entry({ id: e.id })
        }
        const pickFile = (e: Entry) => () => {
                closeShell()
                if (e.kind === ai.config.name) return void boot.go({ file: e.id })
                toFolder(e.parent)
        }
        const selectRow = (e: Entry) => (ev: any) => {
                if (inControl(ev) || !isListed()) return
                void ai.select_file({ id: e.id })
        }
        const files = createFiles(ai, input, { closeShell, toFolder, toMode, isFolderMode, isEdit })
        const pickCard = (c: Item) => (e: any) => (c.id === 'new' ? flip('create')(e) : c.menu ? flip(c.id)(e) : files.pickInsert(c))
        const pickPage = (m: Item) => {
                closeShell()
                if (input.onPage?.(m)) return
                if (m.id === 'band') return void ai.toggle_band()
                if (m.id === 'undo') return void ai.undo({})
                if (m.id === 'redo') return void ai.redo({})
                toMode(m.id)
        }
        const flipSetting = (id: string) => (id === 'band' ? void ai.toggle_band() : void ai.toggle_bar())
        const filter = (chip: string, value: string) => void ai.filter_files({ chip, value })
        const search = (query: string) => void ai.search_files({ query })
        const display = (display: string) => void ai.set_display({ display })
        const pin = (e: Entry) => (ev: any) => {
                stop(ev)
                void ai.toggle_pin({ id: e.id })
        }
        const over = createOver()
        const grab = createFileDrag(over, (id, dir) => {
                if (id.startsWith(`${drive.trash}/`)) return
                if (dir === drive.trash) return void ai.remove_file({ id })
                void ai.move_file({ id, dir })
        })
        const drop = createFileDrop(
                over,
                'os',
                async (items, dir) => {
                        if (items.some((x) => (x.file?.size ?? 0) > uploadMax)) return notice(uploadAlert)
                        await storeFiles(ai, blank, items, dir)
                        void ai.sync_files({})
                },
                () => ai.mode !== 'trash',
        )
        return { ...files, closeShell, press, flip, context, point: atoms.pointOf, foldTree, treeClick, goMode, goBack, openFile, pickFile, selectRow, pickCard, pickPage, flipSetting, filter, search, display, pin, grab, drop, isEdit, openDrawer: atoms.openDrawer }
}
export type Nav = ReturnType<typeof createNav>
