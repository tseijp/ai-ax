import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        entry: {
                index: 'src/index.ts',
                client: 'src/client/index.tsx',
                'client/ui': 'src/client/ui/index.ts',
                'client/ui/slide': 'src/client/ui/slide/index.ts',
                'client/ui/excel': 'src/client/ui/excel/index.ts',
                'client/ui/chart': 'src/client/ui/chart/index.tsx',
                'client/ui/form': 'src/client/ui/form/index.ts',
                'client/ui/plan': 'src/client/ui/plan/index.ts',
                'client/ui/print': 'src/client/ui/print/index.ts',
                const: 'src/const.ts',
                hono: 'src/hono/index.tsx',
                'hono/r2': 'src/hono/r2/index.ts',
                'hono/d1': 'src/hono/d1/index.ts',
                server: 'src/server.tsx',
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
