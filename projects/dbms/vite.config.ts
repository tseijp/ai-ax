// vite.config.ts
import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
        plugins: [cloudflare(), react(), tailwindcss()],
        resolve: {
                alias: {
                        'ai-ax': path.resolve(__dirname, '../../packages/declarative/core/src'),
                },
        },
})
