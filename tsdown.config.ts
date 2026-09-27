import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        entry: {
                index: 'src/core/index.ts',
                client: 'src/client/index.ts',
                const: 'src/const.ts',
                hono: 'src/hono/index.ts',
                react: 'src/client/react.ts',
                server: 'src/server.ts',
                types: 'src/types.ts',
                ui: 'src/client/ui/index.ts',
                r2: 'src/hono/r2/index.ts',
                d1: 'src/hono/d1/index.ts',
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
