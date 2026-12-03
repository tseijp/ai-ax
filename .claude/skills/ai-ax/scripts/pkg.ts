import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sync } from 'ai-ax/chore'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

const SUBPATHS = ['client', 'server', 'hono', 'client/ai', 'client/db', 'client/r2', 'client/ui', 'client/share', 'server/ai', 'server/db', 'server/r2', 'server/ui', 'test', 'share']

process.stdout.write(sync({ root: ROOT, scope: '@ai-ax', main: 'ai-ax', subpaths: SUBPATHS }))
