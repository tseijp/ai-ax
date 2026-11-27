import { HIDDEN, branch, decode, keep, resolve } from '@ai-ax/share'
import { OPS } from '@ai-ax/server-ui-drive-share'
import { createTree } from '@ai-ax/server-ui-drive-executor-tree'
import { isBinary, matchesOf, regexOf, shown, spliced } from '@ai-ax/server-ui-drive-executor-text'
import type { Input, Obj } from '@ai-ax/server-ui-drive-share'

const _path = (parts: any): string => (Array.isArray(parts) ? parts.join('') : String(parts ?? '')).replace(/\/+$/, '')

export const createExecutor = ({ store, doc, quota }: Input) => {
        const _tree = createTree(doc, quota)
        const _trace: any[][] = []
        let _isDebug = false
        const _text = async (path: string) => {
                const found = await store.get(path)
                const text = found ? await new Response(found.body).text() : ''
                return found ? { text, size: found.size, etag: found.etag, isBinary: isBinary(text) } : null
        }
        const _files = async (source: string): Promise<Obj[]> => {
                const regex = new RegExp(source)
                return (await store.list('')).filter(({ path }) => !path.startsWith('.') && !path.endsWith('/') && regex.test(path))
        }
        const _CODES: Record<string, (args: any) => any> = {
                list: ([prefix]) => store.list(prefix),
                head: ([path]) => store.head(_path(path)),
                taken: async ([path]) => (await store.head(_path(path))) ?? (await store.head(`${_path(path)}/`)),
                text: ([path]) => _text(_path(path)),
                put: ([path, body, meta]) => store.put(Array.isArray(path) ? path.join('') : path, body, meta),
                move: ([from, to]) => store.move(_path(from), _path(to)),
                drop: ([path]) => store.drop(_path(path)),
                async dirs([id]) {
                        for (const dir of _tree.missing(_path(id))) _tree.mirror(await store.put(`${dir}/`, '', { kind: 'folder' }), false)
                },
                async purge([id]) {
                        for (const entry of _tree.under(_path(id))) if (entry.site) await store.drop(`${HIDDEN}/${entry.site}`)
                        return _tree.purge(_path(id))
                },
                mirror: ([found, isFull]) => _tree.mirror(found, isFull === true),
                usage: ([found]) => _tree.usage(found),
                find: ([id]) => _tree.find(_path(id)),
                free: ([name, dir]) => _tree.free(name, _path(dir)),
                shift: ([from, to]) => _tree.shift(_path(from), _path(to)),
                pin: ([id]) => _tree.pin(_path(id)),
                push: ([stack, op, depth]) => _tree.push(stack, op, depth),
                pop: ([stack]) => _tree.pop(stack),
                set: ([key, value]) => _tree.set(key, value),
                show: ([text, max, isRaw]) => shown(text, max, isRaw === true),
                splice: ([text, old, next]) => spliced(text, old, next),
                async scan([source, hits]) {
                        const found = await _files(source)
                        return { count: found.length, files: found.slice(0, hits).map(({ path, size, date }) => ({ path, size, date })) }
                },
                async grep([pattern, source, hits, budget]) {
                        const regex = await regexOf(pattern)
                        const matches: string[] = []
                        let room: number = budget
                        if (!regex) return null
                        for (const { path, size } of await _files(source)) {
                                if (matches.length >= hits || room < size) break
                                room -= size
                                const found = await _text(path)
                                if (found && !found.isBinary) matches.push(...matchesOf(path, found.text, regex, hits - matches.length))
                        }
                        return { count: matches.length, matches }
                },
                unless: () => undefined,
                if: () => undefined,
                jump: () => undefined,
                say: (value) => value,
                fail: (parts) => Promise.reject(new Error(parts.join(''))),
        }
        return {
                async run(bytes: Uint8Array) {
                        const codes = decode(bytes)
                        const regs: any[] = []
                        for (let pc = 0; pc < codes.length; pc++) {
                                const [op, , p2, p3, p4] = codes[pc]
                                const args = resolve(p4, regs)
                                const next = branch(OPS[op], p2, args, regs[0])
                                if (_isDebug) _trace.push([pc, OPS[op], p2, p3, p4])
                                if (next >= 0) pc = next - 1
                                if (next >= 0) continue
                                keep(regs, p3, await _CODES[OPS[op]](args))
                        }
                        return regs[0]
                },
                debug: (isOn: boolean) => void (_isDebug = isOn),
                trace: () => _trace.splice(0),
        }
}
