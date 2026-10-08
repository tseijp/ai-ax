import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        entry: {
                index: 'src/index.ts',
                client: 'src/client/index.ts',
                'client/react': 'src/client/react.ts',
                'client/atoms': 'src/client/atoms.ts',
                'client/chat': 'src/client/chat/index.ts',
                'client/drive': 'src/client/drive/index.ts',
                'client/drive/ui': 'src/client/drive/ui/index.ts',
                const: 'src/const.ts',
                hono: 'src/hono/index.ts',
                'hono/r2': 'src/hono/r2/index.ts',
                'hono/d1': 'src/hono/d1/index.ts',
                server: 'src/server.ts',
                types: 'src/types.ts',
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
