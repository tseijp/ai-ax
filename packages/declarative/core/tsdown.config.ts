import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'tsdown/config'

const _ROOT = `${import.meta.dirname}/../../..`

const _dirOf = (port: string) => /^to = "(.*)\/\w+"$/m.exec(readFileSync(`${_ROOT}/ports/${port}/Cargo.toml`, 'utf8'))![1]

const _PORTS = readdirSync(`${_ROOT}/ports`, { withFileTypes: true }).filter((it) => it.isDirectory()).map((it) => it.name)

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
                'server/ai': '../server/packages/ai/src/index.ts',
                'server/db': '../server/packages/db/src/index.ts',
                'server/r2': '../server/packages/r2/src/index.ts',
                'server/ui': '../server/packages/ui/src/index.ts',
                test: '../test/src/index.tsx',
                chore: '../../procedural/chore/src/index.ts',
                share: '../../procedural/share/src/index.ts',
        },
        outDir: 'dist',
        format: ['esm'],
        dts: true,
        minify: true,
        clean: true,
        copy: _PORTS.map((port) => ({ from: `${_ROOT}/${_dirOf(port)}/*.{wasm,ts}`, to: `dist/rust/${port}`, rename: (name, ext) => `${name}.${ext === 'ts' ? 'js' : ext}` })),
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
