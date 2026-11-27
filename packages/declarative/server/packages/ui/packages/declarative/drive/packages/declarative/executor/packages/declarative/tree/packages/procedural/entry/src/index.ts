import { HIDDEN, TRASH } from '@ai-ax/share'
import { ancestors, basename, parentOf, relOf } from '@ai-ax/server-ui-drive-share'
import type { Entry, Obj } from '@ai-ax/server-ui-drive-share'

const _CATEGORIES: Record<string, string[]> = {
        image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif', 'heic'],
        video: ['mp4', 'mov', 'webm', 'mkv', 'avi', 'm4v'],
        audio: ['mp3', 'wav', 'm4a', 'aac', 'flac', 'ogg'],
        pdf: ['pdf'],
        sheet: ['xlsx', 'xls', 'csv', 'tsv', 'numbers'],
        doc: ['doc', 'docx', 'odt', 'rtf', 'pages'],
        slide: ['ppt', 'pptx', 'key', 'odp'],
        archive: ['zip', 'tar', 'gz', '7z', 'rar'],
        code: ['js', 'mjs', 'ts', 'tsx', 'jsx', 'py', 'json', 'yaml', 'yml', 'xml', 'html', 'css', 'sh'],
        text: ['txt', 'md', 'log'],
        font: ['ttf', 'otf', 'woff', 'woff2'],
}

const _BUILT = ['folder', 'file', ...Object.keys(_CATEGORIES)]

const _extOf = (name: string) => (name.includes('.') ? (name.split('.').pop() ?? '').toLowerCase() : '')

const _kindOf = (name: string) => Object.keys(_CATEGORIES).find((kind) => _CATEGORIES[kind].includes(_extOf(name))) ?? 'file'

const _isShown = (id: string) => id !== '' && id !== TRASH && id !== HIDDEN && !id.startsWith(`${HIDDEN}/`)

const _siteOf = (path: string) => (path.startsWith(`${HIDDEN}/`) ? path.split('/')[1] : '')

export const idOf = ({ path }: Obj) => (path.endsWith('/') ? path.slice(0, -1) : path)

export const entryOf = (found: Obj, extra = 0): Entry => {
        const id = idOf(found)
        const name = basename(relOf(id))
        const isOwn = !!found.kind && !_BUILT.includes(found.kind)
        const kind = isOwn ? found.kind! : found.path.endsWith('/') ? 'folder' : _kindOf(name)
        return { id, name, parent: parentOf(relOf(id)), kind, bytes: found.size + extra, iso: found.date, ...(found.site ? { site: found.site } : {}), ...(id.startsWith(`${TRASH}/`) ? { trashed: true } : {}) }
}

export const entriesOf = (objects: Obj[]) => {
        const sizes = objects.reduce((sum: Record<string, number>, found) => ({ ...sum, [_siteOf(found.path)]: (sum[_siteOf(found.path)] ?? 0) + found.size }), {})
        const own = objects.filter((found) => _isShown(idOf(found))).map((found) => entryOf(found, found.site ? (sizes[found.site] ?? 0) : 0))
        const ids = new Set(own.map((entry) => entry.id))
        const dirs = [...new Set(own.flatMap((entry) => ancestors(entry.id)))].filter((dir) => !ids.has(dir))
        return { own, implied: dirs.map((dir) => entryOf({ path: `${dir}/`, size: 0, date: own.find((entry) => entry.id.startsWith(`${dir}/`))!.iso })) }
}

export const totalOf = (objects: Obj[]) => objects.reduce((sum, found) => sum + found.size, 0)
