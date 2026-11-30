import { ins } from './codec.ts'
import { pick } from './extend.ts'
import type { Code } from '../wire/types.ts'

export type Item = Code | { label: string } | { code: Code; to: string }

const _CMPS: Record<string, (left: any, right: any) => boolean> = {
        '=': (left, right) => left === right,
        '!=': (left, right) => left !== right,
        '<': (left, right) => left < right,
        '<=': (left, right) => left <= right,
        '>': (left, right) => left > right,
        '>=': (left, right) => left >= right,
}

const _isRecord = (value: any) => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Uint8Array)

const _refOf = (value: any, name: string): string | null => (_isRecord(value) && Object.keys(value).length === 1 && typeof value[name] === 'string' ? value[name] : null)

const _aim = ([op, p1, , p3, p4, p5]: Code, at: number | undefined, name: string): Code => {
        if (at === undefined) throw new Error(`unknown label: ${name}`)
        return [op, p1, at, p3, p4, p5]
}

export const SLOT: any = new Proxy({}, { get: (_, name) => ({ $: String(name) }) })

export const acc = (path = '') => ({ $acc: path })

export const reg = (path: string) => ({ $reg: path })

export const label = (name: string): Item => ({ label: name })

export const to = (code: Code, name: string): Item => ({ code, to: name })

export const into = ([op, p1, p2, , p4, p5]: Code, at: number): Code => [op, p1, p2, at, p4, p5]

export const control = (op: Record<string, number>) => ({
        unless: (name: string): Item => to(ins(op.unless), name),
        when: (cond: any[], name: string): Item => to(ins(op.if, cond), name),
        jump: (name: string): Item => to(ins(op.jump), name),
})

export const assemble = (items: Item[]): Code[] => {
        const marks: Record<string, number> = {}
        const steps: Exclude<Item, { label: string }>[] = []
        for (const item of items) {
                if ('label' in item) marks[item.label] = steps.length
                if (!('label' in item)) steps.push(item)
        }
        return steps.map((item) => (Array.isArray(item) ? item : _aim(item.code, marks[item.to], item.to)))
}

export const isEmpty = (value: any) => value === undefined || value === null || value === false || value === 0 || value === '' || (Array.isArray(value) && value.length === 0)

export const resolve = (value: any, regs: any[]): any => {
        const head = _refOf(value, '$acc')
        const path = _refOf(value, '$reg')
        if (head !== null) return pick(regs[0], head) ?? null
        if (path !== null) return pick(regs, path) ?? null
        if (Array.isArray(value)) return value.map((item) => resolve(item, regs))
        if (!_isRecord(value)) return value
        return Object.fromEntries(Object.keys(value).map((key) => [key, resolve(value[key], regs)]))
}

export const holds = ([left, cmp, right]: any[]): boolean => _CMPS[cmp](left ?? null, right ?? null)

export const branch = (name: string, p2: number, cond: any, held: any): number => {
        if (name === 'jump') return p2
        if (name === 'unless' && isEmpty(held)) return p2
        if (name === 'if' && !holds(cond)) return p2
        return -1
}

export const mute = (code: Code): Code => into(code, -1)

export const keep = (regs: any[], p3: number, value: any) => {
        if (value === undefined || p3 < 0) return
        regs[0] = value
        if (p3 > 0) regs[p3] = value
}
