import { defineConfig } from 'tsdown/config'

export default defineConfig({
        cwd: process.cwd(),
        entry: ['src/index.ts', 'src/client.ts', 'src/const.ts', 'src/hono.ts', 'src/react.ts', 'src/server.ts', 'src/types.ts'],
        outDir: 'dist',
        format: ['esm'],
        dts: true,
        minify: true,
        clean: true,
        deps: {
                skipNodeModulesBundle: true,
                onlyBundle: [],
        },
        outExtensions: () => ({
                js: '.js',
                dts: '.d.ts',
        }),
})
