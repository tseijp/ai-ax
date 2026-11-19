import { ask, notice } from '../../../utils/atoms'
import { folderAsk, folderDefault, homeMenu, infoOf, renameAsk } from '../../const'
import type { Entry } from '../../types'
import type { Item } from '../../../utils/atoms'
import type { ShellInput } from '../../types'
export interface Nav {
        closeShell: () => void
        toFolder: (path: string) => void
        toMode: (mode: string) => void
        isFolderMode: () => boolean
        isEdit: () => boolean
}
const HOME = homeMenu.map((m) => m.id)
export const createFiles = (ai: any, input: ShellInput, nav: Nav) => {
        const target = () => (nav.isFolderMode() ? (ai.folder as string) : '')
        const askName = (current: string) => ask(renameAsk, current)
        const makeFolder = async (parent: string, enter: boolean) => {
                const name = ask(folderAsk, folderDefault)
                if (!name) return
                const e = await ai.create_file({ kind: 'folder', name, parent })
                if (enter) nav.toFolder(e.id)
        }
        const uploadInto = async (parent: string, enter: boolean) => {
                await ai.upload_file({ parent })
                if (enter && !nav.isFolderMode()) nav.toFolder('')
        }
        const uploadTree = async (parent: string, enter: boolean) => {
                const out = await ai.upload_folder({ parent })
                if (enter && typeof out === 'object') nav.toFolder(out.folder)
        }
        const pickHome = (m: Item) => {
                nav.closeShell()
                if (m.id === 'folder') return void makeFolder(target(), true)
                if (m.id === 'upload') return void uploadInto(target(), true)
                if (m.id === 'upload-folder') return void uploadTree(target(), true)
        }
        const renameRow = (e: Entry) => {
                const name = askName(e.name)
                if (name) void ai.rename_file({ id: e.id, name })
        }
        const pickRow = (e: Entry) => (m: Item) => {
                nav.closeShell()
                if (m.id === 'open') return void ai.open_entry({ id: e.id })
                if (m.id === 'rename') return void renameRow(e)
                if (m.id === 'folder') return void makeFolder(e.id, false)
                if (m.id === 'upload') return void uploadInto(e.id, false)
                if (m.id === 'upload-folder') return void uploadTree(e.id, false)
                if (m.id === 'download') return void ai.download_file({ id: e.id })
                if (m.id === 'info') return notice(infoOf(e))
                if (m.id === 'pin') return void ai.toggle_pin({ id: e.id })
                if (m.id === 'remove' || m.id === 'purge') return void ai.remove_file({ id: e.id })
                if (m.id === 'restore') return void ai.restore_file({ id: e.id })
        }
        const pickStorage = (m: Item) => {
                nav.closeShell()
                if (m.id === 'manage') return nav.toMode('storage')
                if (m.id === 'empty') return void ai.empty_trash({})
                if (m.id === 'refresh') return void ai.sync_files({})
        }
        const pickInsert = (m: Item) => {
                nav.closeShell()
                if (HOME.includes(m.id)) return pickHome(m)
                if (m.id === input.create) return void ai.new_file({ parent: target() })
                if (nav.isEdit() || !input.create) return input.insert?.(m)
                const then = input.intents?.[m.id] ?? input.fallback?.(m)
                if (then) void ai.new_file({ parent: target(), then: then.name, input: then.input })
        }
        return { target, askName, pickHome, pickRow, pickStorage, pickInsert }
}
