import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

export type Part = string | string[]

export interface Shown {
        regs?: Record<string, string>
        sides?: Record<string, string>
}

const _JUMPS = ['if', 'unless', 'jump']

const _NOTE = 'コードから生成した file。直接は編集しない。'

const _WRAP: Record<string, (value: any) => string> = {
        $: (name) => `$${name}`,
        $reg: (path) => `@${path}`,
        $acc: (path) => `acc${path ? `.${path}` : ''}`,
        $get: (key) => `tree[${key}]`,
        $m: (parts) => `memo[${[parts].flat().map((part) => (typeof part === 'string' ? part : show(part))).join('')}]`,
}

export const show = (value: any): string => {
        if (value === null || value === undefined) return 'null'
        if (value instanceof Uint8Array) return `bytes(${value.length})`
        if (typeof value !== 'object') return JSON.stringify(value)
        if (Array.isArray(value)) return `[${value.map(show).join(', ')}]`
        const keys = Object.keys(value)
        if (keys.length === 1 && Object.hasOwn(_WRAP, keys[0])) return _WRAP[keys[0]](value[keys[0]])
        return `{${keys.map((key) => `${key}: ${show(value[key])}`).join(', ')}}`
}

export const named = (text: string, regs: Record<string, string> = {}) => text.replace(/@(\d+)/g, (found, at) => (regs[at] ? `@${regs[at]}` : found))

export const line = ([addr, op, p1, p2, p3, p4, p5]: any[], { regs = {}, sides }: Shown = {}): string => {
        const isJump = _JUMPS.includes(op)
        const side = sides ? `${sides[p5] ?? '·'} ` : ''
        const body = p4 === null || p4 === undefined ? [] : [named(show(p4), regs)]
        const flags = [p1 ? `p1=${p1}` : '', !isJump && p2 ? `p2=${p2}` : '', !sides && p5 ? `p5=${p5}` : ''].filter(Boolean)
        const into = p3 > 0 ? [`⇒ @${regs[p3] ?? p3}`] : []
        const goal = isJump ? [`→ ${String(p2).padStart(2, '0')}`] : []
        return `${String(addr).padStart(2, '0')} ${side}${[String(op).padEnd(7), ...body, ...flags, ...into, ...goal].join(' ')}`.trimEnd()
}

const _cell = (text: any) => String(text).replace(/\|/g, '\\|').replace(/\n/g, ' ')

export const table = (head: string[], rows: any[][]): string[] => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((row) => `| ${row.map(_cell).join(' | ')} |`)]

// @NOTE 命令の file (guidelines.md と同じ形式) から、### の題と、その下の先頭の命令文を取り出す。生成する file を命令と 1 行ずつ対応させるために使う
export const commands = (text: string) => text.split(/^### /m).slice(1).map((part) => ({ title: part.split('\n')[0].trim(), lines: part.split('\n').filter((line) => line.startsWith('- ')).map((line) => line.slice(2)) }))

export const fence = (lines: string[]): string[] => ['```text', ...(lines.length ? lines : ['なし']), '```']

export const tree = <T>(roots: T[], kids: (node: T) => T[], label: (node: T) => string, lead = ''): string[] =>
        roots.flatMap((node, index) => {
                const isLast = index === roots.length - 1
                return [`${lead}${isLast ? '└─ ' : '├─ '}${label(node)}`, ...tree(kids(node), kids, label, `${lead}${isLast ? '   ' : '│  '}`)]
        })

export const page = (file: string, title: string, parts: Part[]) => {
        const text = [`# ${title}`, _NOTE, ...parts.map((part) => [part].flat().join('\n'))].join('\n\n')
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, `${text}\n`)
        process.stdout.write(`${file} ${text.split('\n').length} 行\n`)
}
