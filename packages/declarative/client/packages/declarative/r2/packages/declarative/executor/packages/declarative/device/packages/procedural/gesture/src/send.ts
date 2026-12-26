import { fire, snap } from '@ai-ax/client-share'
import { AREA, initUrl, localOf, storageUrl } from '@ai-ax/client-r2-share'
import { choose, joined } from './files.ts'
import type { Dropped } from './files.ts'

const _LANES = 4

const _NAMED = 20

const _stay = (e: Event) => e.preventDefault()

const _post = async (path: string, file: File | null, group: string): Promise<string> => {
        const headers = file?.type ? { 'content-type': file.type } : undefined
        const res = await fetch(`${storageUrl(path)}?group=${group}${file ? '' : '&kind=folder'}`, { method: 'POST', headers, body: file ?? '' }).catch(() => null)
        const made = res?.ok ? await res.json() : null
        return made?.ok ? made.result.id : ''
}

const _each = async (items: Dropped[], run: (item: Dropped) => Promise<void>) => {
        for (const item of items) await run(item)
}

const _told = (notes: [text: string, items: Dropped[]][]) => {
        const lines = notes.filter(([, items]) => items.length > 0).map(([text, items]) => [text, ...items.slice(0, _NAMED).map(({ path }) => path)].join('\n'))
        if (lines.length > 0) window.alert(lines.join('\n\n'))
}

export const send = async (given: Dropped[], dir: string, isEnter: boolean) => {
        const items = given.map(({ path, file }) => ({ path: path.normalize('NFC'), file }))
        const { limit, refuse, lost } = localOf(snap())
        const fits = items.filter(({ file }) => (file?.size ?? 0) <= limit)
        const [group, files] = [crypto.randomUUID(), fits.filter(({ file }) => file)]
        const dirs = fits.filter(({ path, file }) => !file && path.includes('/'))
        const tops = new Set(fits.filter(({ path, file }) => !file || path.includes('/')).map(({ path }) => path.split('/')[0]))
        const roots: Record<string, string> = {}
        const fails: Dropped[] = []

        let _done = 0
        const _shown = () => fire(AREA, { type: 'sending', part: [_done, dirs.length + files.length] })
        const _one = async (item: Dropped) => {
                const [top, ...rest] = item.path.split('/')
                const made = await _post(rest.length > 0 ? [roots[top], ...rest].join('/') : joined(top, dir), item.file, group)
                if (made === '') fails.push(item)
                _done++
                _shown()
        }
        _shown()
        window.addEventListener('beforeunload', _stay)
        for (const top of tops) roots[top] = (await _post(joined(top, dir), null, group)) || joined(top, dir)
        await _each(dirs, _one)
        await Promise.all(Array.from({ length: _LANES }, (_, lane) => _each(files.filter((_, at) => at % _LANES === lane), _one)))
        window.removeEventListener('beforeunload', _stay)
        fire(AREA, { type: 'sending', part: null })
        fire(AREA, { type: 'uploaded', dir, top: Object.values(roots)[0] ?? '', count: items.length, isEnter })
        _told([[refuse, items.filter((item) => !fits.includes(item))], [lost, fails]])
}

export const pick = async ({ dir, isTree, isEnter }: { dir: string; isTree: boolean; isEnter: boolean }) => {
        const files = await choose(isTree)
        if (files.length > 0) await send(files.map((file: any) => ({ path: file.webkitRelativePath || file.name, file })), dir, isEnter)
        return files.length
}

export const init = async ({ init, ...input }: { init: string; kind: string; name: string; parent: string }) => {
        const res = await fetch(`${initUrl(init)}?${new URLSearchParams(input)}`, { method: 'POST' }).catch(() => null)
        const made = res?.ok ? await res.json() : null
        fire(AREA, made?.ok ? { type: 'opened', result: made.result } : { type: 'create', ...input, then: 'opened' })
}
