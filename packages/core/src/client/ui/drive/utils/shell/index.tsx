import { createElement } from 'react'
import { notice, stop } from '../../../utils/atoms'
import { configure } from '../config'
import { back, bootShell, go } from '../boot'
import { install, storeFiles } from '../actions'
import * as drive from '../model'
import { isDrive } from '../url'
import { createOver } from '../over'
import { createFileDrag } from '../drag'
import { createFileDrop } from '../drop'
import { uploadAlert, uploadMax } from '../../const'
import { createFiles } from '../files'
import { atPoint, closeDrawer, isDrawerOpen, noPoint, openDrawer, pointAtom } from '../../atoms'
import { Chips } from '../../ui/chips'
import { Leaf, More } from '../../ui/leaf'
import { Layout } from '../../ui/layout'
import type { Entry } from '../../types'
import type { Item } from '../../../utils/atoms'
import type { LayoutProps } from '../../ui/layout'
import type { ShellInput } from '../../spec'
const inControl = (ev: any) => !!ev.target?.closest?.('button, a, input, label')
export const shell = (ai: any, input: ShellInput = {}) => {
        install(ai)
        if (input.blank) configure({ blank: input.blank })
        const menu = () => ai.shellMenu as string
        const setMenu = (id: string) => ai.set_shell_menu({ id })
        const isEdit = () => !!ai.file
        const isFolderMode = () => ai.mode === '' && ai.folder !== ''
        const isListed = () => ai.mode !== '' && isDrive(ai.mode)
        const toFolder = (path: string) => void go(ai, { folder: path })
        const toMode = (mode: string) => void go(ai, { mode })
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
        const goBack = () => {
                closeShell()
                void back(ai)
        }
        const openFile = (e: Entry) => (ev: any) => {
                if (inControl(ev) || e.trashed) return
                if (e.kind.startsWith('folder')) return toFolder(e.id)
                void ai.open_entry({ id: e.id })
        }
        const pickFile = (e: Entry) => () => {
                closeShell()
                if (e.kind === ai.config.name) return void go(ai, { file: e.id })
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
                        await storeFiles(ai, items, dir)
                        void ai.sync_files({})
                },
                () => ai.mode !== 'trash',
        )
        const boot = (hooks: Parameters<typeof bootShell>[1] = {}) => bootShell(ai, hooks)
        const point = () => pointAtom.value
        const ui = { ai, ...files, closeShell, press, flip, context, point, foldTree, treeClick, goMode, goBack, openFile, pickFile, selectRow, pickCard, pickPage, flipSetting, filter, search, display, pin, grab, drop, openDrawer, isEdit, boot, Leaf, More, Chips, Layout: (props: Omit<LayoutProps, 'ui'>) => createElement(Layout, { ui, ...props }) }
        return ui
}
export type Shell = ReturnType<typeof shell>
