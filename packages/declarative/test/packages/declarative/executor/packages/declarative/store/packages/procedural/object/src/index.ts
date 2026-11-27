import { canon, hashBytes, hashText } from '@ai-ax/test-executor-share'
import type { Listing, Tally } from '@ai-ax/test-share'

export interface Entry {
        bytes: Uint8Array
        tag: string
        meta: any
        at: number
}

export interface Call {
        store: string
        node: string
        id: string
        verb: string
        keys: string[]
        sign: string
        size: number
        fault: string
        isDone: boolean
        isRepeat: boolean
        isBilled?: boolean
}

export interface Trap {
        store: string
        verb: string
        nth: number
        key: string
}

type Apply = (objects: Map<string, Entry>, call: Call, args: any[], tag: string, now: number) => any

const _shown = (key: string, found: Entry) => ({ key, size: found.bytes.length, tag: found.tag, meta: found.meta, at: found.at })

const _APPLY: Record<string, Apply> = {
        get(objects, call, [key, offset = 0, length]) {
                const found = objects.get(String(key))
                if (!found) return null
                const bytes = found.bytes.slice(offset, length === undefined || length === null ? undefined : offset + length)
                call.size = bytes.length
                return { ..._shown(String(key), found), bytes }
        },
        head(objects, _, [key]) {
                const found = objects.get(String(key))
                return found ? _shown(String(key), found) : null
        },
        put(objects, call, [key, bytes, tag, meta], next, now) {
                const held = objects.get(String(key))
                const isFree = tag === null || tag === undefined || (held?.tag ?? '') === tag
                if (!isFree) return null
                objects.set(String(key), { bytes: bytes.slice(), tag: `${next}${hashBytes(bytes)}`, meta: meta ?? {}, at: now })
                call.isDone = true
                return _shown(String(key), objects.get(String(key))!)
        },
        delete(objects, call, [keys]) {
                call.isDone = call.keys.filter((key) => objects.delete(key)).length > 0
                return null
        },
        list(objects, _, [prefix = '']) {
                const keys = [...objects.keys()].filter((key) => key.startsWith(prefix)).sort()
                return keys.map((key) => _shown(key, objects.get(key)!))
        },
}

export const callOf = (verb: string, store: string, id: string, args: any[], tag: string): Call => {
        const keys: string[] = verb === 'delete' ? [args[0]].flat().map(String) : verb === 'list' ? [] : [String(args[0])]
        const sign = verb === 'get' ? `${keys[0]}/${args[1] ?? 0}/${args[2] ?? ''}/${tag}` : ''
        return { store, node: id.split('#')[0], id, verb, keys, sign, size: verb === 'put' ? args[1].length : 0, fault: '', isDone: false, isRepeat: false }
}

export const applyOf: Apply = (objects, call, args, tag, now) => _APPLY[call.verb](objects, call, args, tag, now)

export const takeOf = (traps: Trap[], call: Call): string => {
        const found = traps.find((trap) => trap.store === call.store && trap.verb.split('.')[0] === call.verb && (trap.key === '' || call.keys.includes(trap.key)))
        if (!found || found.nth-- > 0) return ''
        traps.splice(traps.indexOf(found), 1)
        return found.verb
}

export const forkOf = (source: Map<string, Entry>, target: Map<string, Entry>, keys: string[] | null): Map<string, Entry> => {
        if (!keys) return new Map(source)
        keys.forEach((key) => (source.has(key) ? target.set(key, source.get(key)!) : target.delete(key)))
        return target
}

export const listOf = (objects: Map<string, Entry>): Listing => {
        const keys = [...objects.keys()].sort()
        const sizes = keys.map((key) => objects.get(key)!.bytes.length)
        const bytes = sizes.reduce((sum, size) => sum + size, 0)
        return { keys, bytes, top: Math.max(0, ...sizes), shape: [`objects:${keys.length}`, `bytes:2^${Math.ceil(Math.log2(bytes + 1))}`] }
}

export const sumsOf = (objects: Map<string, Entry>): Record<string, string> => Object.fromEntries([...objects.keys()].sort().map((key) => [key, hashBytes(objects.get(key)!.bytes)]))

export const digestOf = (objects: Map<string, Entry>): string => hashText([...objects.keys()].sort().map((key) => `${key}:${hashBytes(objects.get(key)!.bytes)}:${canon(objects.get(key)!.meta)}`).join('\n'))

export const tallyOf = (calls: Call[]): Tally => {
        const count = (isHit: (call: Call) => boolean) => calls.filter(isHit).length
        const puts = calls.filter((call) => call.verb === 'put' && call.isDone)
        return {
                get: count((call) => call.verb === 'get'),
                head: count((call) => call.verb === 'head'),
                put: count((call) => call.verb === 'put'),
                list: count((call) => call.verb === 'list'),
                delete: count((call) => call.verb === 'delete'),
                calls: calls.length,
                bytes: calls.reduce((total, call) => total + call.size, 0),
                wrote: puts.length,
                fail: count((call) => call.fault !== ''),
                after: count((call) => call.fault.endsWith('.after')),
                repeat: count((call) => call.isRepeat),
                faults: calls.filter((call) => call.fault !== '').map((call) => `fault:${call.fault}`),
                keys: puts.map((call) => call.keys[0]),
                reads: calls.filter((call) => call.verb === 'get').map((call) => `${call.sign.slice(0, call.sign.lastIndexOf('/'))}=${call.size}`),
        }
}
