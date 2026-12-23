import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'

export interface Pack {
        name: string
        dir: string
        entry: string
        kind: string
        role: string
        area: string
        lines: number
        longest: number
        branches: number
        imports: string[]
        externals: string[]
        children: string[]
}

export const KINDS = ['declarative', 'procedural']

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g

const _count = (text: string, mark: RegExp) => (text.match(mark) ?? []).length

const _files = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? _files(join(dir, entry.name)) : /(?<!\.d)\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [])) : [])

const _outer = (spec: string) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])

const _isClash = (dir: string, name: string) => basename(dir) === 'procedural' && existsSync(join(dirname(dir), 'declarative', name))

export const dirsOf = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== 'node_modules').map((entry) => join(dir, entry.name)) : [])

const _foundOf = (dir: string): string[] => dirsOf(join(dir, 'packages')).flatMap((sub) => (KINDS.includes(basename(sub)) ? dirsOf(sub) : [sub]))

const _isTyped = (dir: string) => !existsSync(join(dir, 'Cargo.toml')) || existsSync(join(dir, 'package.json'))

export const childrenOf = (dir: string): string[] => _foundOf(dir).filter(_isTyped)

export const walk = (dir: string): string[] => [dir, ...childrenOf(dir).flatMap(walk)]

export const nameOf = (scope: string, root: string, dir: string) => {
        const parts = relative(root, dir).split('/')
        const isDropped = (part: string, at: number) => part === 'packages' || (KINDS.includes(part) && !_isClash(join(root, ...parts.slice(0, at + 1)), parts[at + 1]))
        return `${scope}/${parts.filter((part, at) => !isDropped(part, at)).join('-')}`
}

const _packOf = (scope: string, root: string, dir: string): Pack => {
        const texts = _files(join(dir, 'src')).map((file) => readFileSync(file, 'utf8'))
        const parts = relative(root, dir).split('/')
        const text = texts.join('\n')
        const specs = [...new Set([...text.matchAll(IMPORT)].map((match) => match[1]))]
        const role = parts.includes('executor') ? 'executor' : parts.includes('compiler') ? 'compiler' : 'other'
        const entry = ['index.tsx', 'index.ts'].map((name) => join(dir, 'src', name)).find((path) => existsSync(path)) ?? ''
        const externals = [...new Set(specs.filter((spec) => !spec.startsWith('.') && !spec.startsWith('node:') && !spec.startsWith(`${scope}/`)).map(_outer))].sort()
        return { name: nameOf(scope, root, dir), dir, entry, kind: basename(dirname(dir)) === 'procedural' ? 'procedural' : 'declarative', role, area: parts[1] ?? parts[0], lines: texts.length ? _count(text, /\n/g) + texts.length : 0, longest: Math.max(0, ...texts.map((one) => _count(one, /\n/g) + 1)), branches: _count(text, /\bif \(/g) + _count(text, / \? /g), imports: specs.filter((spec) => spec.startsWith(`${scope}/`)), externals, children: childrenOf(dir).map((kid) => nameOf(scope, root, kid)) }
}

export const packs = (scope: string, root: string): Pack[] => childrenOf(dirname(root)).flatMap(walk).map((dir) => _packOf(scope, root, dir)).filter((pack) => pack.lines > 0)
