import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const _SKIP = ['node_modules', 'target', 'src', 'dist']

const _BRANCH = /\bif\b|\bmatch\b/g

const _KINDS = ['packages', 'declarative', 'procedural']

const _dirs = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter((it) => it.isDirectory()).map((it) => it.name)

const _filesOf = (dir: string): string[] => {
        const own = readdirSync(dir).filter((name) => name.endsWith('.rs')).map((name) => join(dir, name))
        return [...own, ..._dirs(dir).flatMap((name) => _filesOf(join(dir, name)))]
}

const _found = (dir: string): string[] => {
        const next = _dirs(dir).filter((name) => !_SKIP.includes(name) && !name.startsWith('.'))
        return [...(existsSync(join(dir, 'Cargo.toml')) ? [dir] : []), ...next.flatMap((name) => _found(join(dir, name)))]
}

const _roleOf = (parts: string[]) => {
        if (parts.includes('compiler')) return 'compiler'
        return parts.includes('executor') ? 'executor' : 'other'
}

const _crateOf = (scope: string, root: string, dir: string) => {
        const parts = relative(root, dir).split(sep)
        const names = parts.filter((name) => !_KINDS.includes(name))
        const texts = _filesOf(join(dir, 'src')).map((path) => readFileSync(path, 'utf8'))
        const sizes = texts.map((text) => text.trimEnd().split('\n').length)
        const deps = readFileSync(join(dir, 'Cargo.toml'), 'utf8').split('[dependencies]')[1]?.split('\n[')[0] ?? ''
        const imports = [...deps.matchAll(/^[\w-]+-ax-([\w-]+) = /gm)].map((it) => `${scope}/${it[1]}`)
        return {
                name: `${scope}/${names.join('-')}`,
                dir,
                kind: parts.filter((name) => name === 'declarative' || name === 'procedural').at(-1) ?? '',
                role: _roleOf(names),
                area: names[0],
                lines: sizes.reduce((sum, size) => sum + size, 0),
                longest: Math.max(0, ...sizes),
                branches: texts.reduce((sum, text) => sum + (text.match(_BRANCH)?.length ?? 0), 0),
                imports,
                externals: [] as string[],
        }
}

export type Crate = ReturnType<typeof _crateOf>

export const crates = (scope: string, root: string) => _found(root).map((dir) => _crateOf(scope, root, dir))
