import { globSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { defineConfig } from 'tsdown/config'

const _ROOT = `${import.meta.dirname}/../../..`

const _FILES = globSync('packages/**/package.json', { cwd: _ROOT, exclude: (name) => name === 'node_modules' })

const _WASMS: [name: string, dir: string, paths: Record<string, string>][] = _FILES.flatMap((file) =>
        Object.entries(JSON.parse(readFileSync(`${_ROOT}/${file}`, 'utf8')).imports ?? {}).map(([name, paths]: any) => [name, dirname(file), paths]),
)

const _dirOf = (name: string) => `wasm/${name.slice(1).replace('.wasm', '')}`

// @MEMO import の名前 (#<key>.wasm) の末尾の .wasm を消さないこと。vite は依存を先に bundle するとき名前の末尾で wasm と判定して外部のまま残す。消すと、公開した ai-ax を使う worker の dev server が起動時に crash する
const _distOf = (name: string, path: string) => path.replace('./src/', `./${_dirOf(name)}/`).replace(/ts$/, 'js')

const _IMPORTS = Object.fromEntries(_WASMS.map(([name, , paths]) => [name, Object.fromEntries(Object.entries(paths).map(([key, path]) => [key, _distOf(name, path)]))]))

export default defineConfig({
        cwd: process.cwd(),
        tsconfig: '../../../tsconfig.json',
        entry: {
                index: 'src/index.tsx',
                client: '../client/src/index.tsx',
                server: '../server/src/index.tsx',
                hono: '../hono/src/index.tsx',
                'client/share': '../client/packages/procedural/share/src/index.ts',
                'client/ai': '../client/packages/declarative/ai/src/index.tsx',
                'client/db': '../client/packages/declarative/db/src/index.tsx',
                'client/r2': '../client/packages/declarative/r2/src/index.tsx',
                'client/ui': '../client/packages/declarative/ui/src/index.tsx',
                'server/ai': '../server/packages/declarative/ai/src/index.tsx',
                'server/db': '../server/packages/declarative/db/src/index.tsx',
                'server/r2': '../server/packages/declarative/r2/src/index.tsx',
                'server/ui': '../server/packages/declarative/ui/src/index.tsx',
                test: '../test/src/index.tsx',
                chore: '../../procedural/chore/src/index.ts',
                share: '../../procedural/share/src/index.ts',
        },
        outDir: 'dist',
        format: ['esm'],
        dts: true,
        minify: true,
        clean: true,
        copy: _WASMS.map(([name, dir]) => ({ from: `${_ROOT}/${dir}/src/{*.wasm,node.ts,web.ts}`, to: `dist/${_dirOf(name)}`, rename: (file, ext) => `${file}.${ext.replace('ts', 'js')}` })),
        plugins: [
                {
                        name: 'imports',
                        generateBundle() {
                                this.emitFile({ type: 'asset', fileName: 'package.json', source: JSON.stringify({ type: 'module', sideEffects: false, imports: _IMPORTS }) })
                        },
                },
        ],
        deps: {
                // @MEMO npm の package 名の形をした import を全て外部扱いにする (yjs や react を dist に入れない)
                neverBundle: true,
                // @MEMO @ai-ax/* も package 名の形なので、内部 package だけ bundle に戻す。外すと各 entry に自分の src しか入らない
                alwaysBundle: [/^@ai-ax\//],
                // @MEMO node_modules から bundle してよい依存は無し。外部の依存が bundle に紛れ込むと build が error になる
                onlyBundle: [],
                // @MEMO 型だけは @ai-ax/share を bundle せず外部のまま残す。外すと share の型が共有 chunk (index-*.d.ts) に分かれる
                dts: { alwaysBundle: [/^@ai-ax\/(?!share$)/] },
        },
        outputOptions: (options) => ({
                ...options,
                // @MEMO 外部のまま残した @ai-ax/share を公開名の ai-ax/share に書き換える。対象は .d.ts だけ (js は bundle 済み)
                paths: { '@ai-ax/share': 'ai-ax/share' },
        }),
        inputOptions: (options) => ({
                ...options,
                external: /^#/,
                // @MEMO entry の export に追加を許し、share の code を share.js に置く。既定だと共有 chunk (src-*.js) に分かれる
                preserveEntrySignatures: 'allow-extension',
        }),
        outExtensions: () => ({
                js: '.js',
                dts: '.d.ts',
        }),
})
