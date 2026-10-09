import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        entry: {
                index: 'src/index.ts',
                client: 'src/client/index.tsx',
                'client/react': 'src/client/react.tsx',
                'client/atoms': 'src/client/atoms.ts',
                'client/event': 'src/client/event.ts',
                'client/chat': 'src/client/chat/index.ts',
                'client/drive': 'src/client/drive/index.tsx',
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
