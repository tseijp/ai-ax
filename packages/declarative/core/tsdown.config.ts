import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        tsconfig: '../../../tsconfig.json',
        entry: {
                index: 'src/index.tsx',
                client: '../client/src/index.tsx',
                server: '../server/src/index.tsx',
                hono: '../hono/src/index.tsx',
                'client/db': '../client/packages/db/src/index.ts',
                'client/ui': '../client/packages/ui/src/index.ts',
                'server/ai': '../server/packages/ai/src/index.ts',
                'server/db': '../server/packages/db/src/index.ts',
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
        deps: {
                // @MEMO npm の package 名の形をした import を全て外部扱いにする (yjs や react を dist に入れない)
                neverBundle: true,
                // @MEMO @ai-ax/* も package 名の形なので、内部 package だけ bundle に戻す。外すと各 entry に自分の src しか入らない
                alwaysBundle: [/^@ai-ax\//],
                // @MEMO node_modules から bundle してよい依存は無し。外部の依存が bundle に紛れ込むと build が error になる
                onlyBundle: [],
        },
        inputOptions: (options) => ({
                ...options,
                // @MEMO entry の export に追加を許し、share の code を share.js に置く。既定だと共有 chunk (src-*.js) に分かれる
                // @MEMO 型の側の index-*.d.ts はこの設定では消えない。型だけの file なのでそのままにしている
                preserveEntrySignatures: 'allow-extension',
        }),
        outExtensions: () => ({
                js: '.js',
                dts: '.d.ts',
        }),
})
