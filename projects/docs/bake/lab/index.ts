import { build } from 'esbuild'
import { createServer } from 'http'
import { join } from 'path'
import { chromium } from '/home/node/.local/share/pnpm/global/5/node_modules/playwright'
import type { Job, Lab } from './types'

const PORT = 4611

const FLAGS = ['--enable-unsafe-webgpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

const HTML = '<!doctype html><meta charset="utf-8"><body><script src="/page.js"></script></body>'

export const createLab = async (): Promise<Lab> => {
        const bundle = await build({ entryPoints: [join(__dirname, 'page.ts')], bundle: true, write: false, format: 'iife' })
        const code = bundle.outputFiles[0].text
        const server = createServer((req, res) => {
                const isCode = req.url === '/page.js'
                res.writeHead(200, { 'content-type': isCode ? 'text/javascript' : 'text/html' })
                res.end(isCode ? code : HTML)
        })
        await new Promise<void>((done) => server.listen(PORT, done))
        const browser = await chromium.launch({ args: FLAGS })
        const page = await browser.newPage()
        const faults: string[] = []
        page.on('pageerror', (e: Error) => faults.push(e.message))
        page.on('console', (m: any) => faults.push(m.text()))
        await page.goto('http://localhost:' + PORT + '/')
        const shoot = async (job: Job) => Buffer.from(await page.evaluate((j: Job) => (window as any).shoot(j), job), 'base64')
        const cost = (lod: number) => page.evaluate((l: number) => (window as any).cost(l), lod)
        const close = async () => {
                await browser.close()
                server.close()
        }
        return { faults, shoot, cost, close }
}
