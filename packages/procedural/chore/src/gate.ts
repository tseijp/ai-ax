import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import core from '#chore.wasm'
import { createEngine } from '@ai-ax/share'

export interface Made {
        at: string
        name: string
        entry: string
        isRust: boolean
        deps: string[]
        uses: string[]
        outer: string[]
        counts: Record<string, number>
        files: [path: string, text: string][]
}

export interface Judged {
        parts: Made[]
        errors: string[]
        own: string
}

const _TEXTS = /\.(rs|tsx?|toml|json)$/

const _SKIPPED = /^(\.|node_modules$|target$|dist$|projects$)/

const _APPS = ['src', 'projects']

const _TYPED = /\.tsx?$/

const _textOf = (file: string) => (existsSync(file) ? readFileSync(file, 'utf8') : '')

const _walk = (root: string, at: string): [string, string][] =>
        readdirSync(join(root, at), { withFileTypes: true }).filter((it) => !_SKIPPED.test(it.name)).flatMap((it): [string, string][] => {
                const path = `${at}/${it.name}`
                if (it.isDirectory()) return [[`${path}/`, ''], ..._walk(root, path)]
                return [[path, _TEXTS.test(it.name) ? _textOf(join(root, path)) : '']]
        })

export const gate = (root: string, scope: string, main: string): Judged => {
        const { types = [], paths = {}, baseUrl } = JSON.parse(_textOf(join(root, 'tsconfig.json')) || '{}').compilerOptions ?? {}
        const inner = Object.entries<string[]>(paths).map(([name, [path]]) => [name, join(baseUrl ?? '.', path)])
        const own = _textOf(join(root, 'Cargo.toml'))
        const files = _walk(root, 'packages')
        const apps = _APPS.filter((at) => existsSync(join(root, at))).flatMap((at) => _walk(root, at)).filter(([path]) => _TYPED.test(path))
        const [parts, errors, made] = createEngine(core).ask(0, { scope, main, types, paths: inner, base: baseUrl ?? null, own, files, apps })
        return { parts, errors, own: made }
}
