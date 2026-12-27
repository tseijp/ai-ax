import type { Item } from './types.ts'

const _MUTE = 255

const _BASE: Record<string, (...args: any[]) => any> = {
        say: (value: any) => ['say', value],
        set: (key: any, value: any) => ['set', [key, value]],
        del: (key: any) => ['del', key],
        wipe: (head: any) => ['wipe', head],
        dump: (heads: any) => ['dump', heads],
        load: (text: any, ...heads: any[]) => ['load', [text, heads]],
        call: (name: string, input: any = {}) => ['dev', ['call', { name, input }]],
        get: (key: any) => ({ $get: key }),
        acc: (path: any = '') => ({ $acc: path }),
        reg: (path: any) => ({ $reg: path }),
        into: ([name, args]: Item, to: number): Item => [name, args, to],
        mute: ([name, args]: Item): Item => [name, args, _MUTE],
        label: (name: string) => ['label', name],
        unless: (name: string) => ['unless', null, 0, name],
        when: (cond: any[], name: string) => ['if', cond, 0, name],
        jump: (name: string) => ['jump', null, 0, name],
}

export const QUERY: any = new Proxy(_BASE, { get: (base, name) => base[String(name)] ?? ((payload: any = null) => ['dev', [String(name), payload]]) })
