import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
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
                'test/ai': '../test/packages/ai/src/index.ts',
                'test/db': '../test/packages/db/src/index.ts',
                'test/ui': '../test/packages/ui/src/index.ts',
                share: '../../procedural/share/src/index.ts',
        },
        outDir: 'dist',
        format: ['esm'],
        dts: true,
        minify: true,
        clean: true,
        deps: {
                neverBundle: true,
                onlyBundle: [],
        },
        outExtensions: () => ({
                js: '.js',
                dts: '.d.ts',
        }),
})
