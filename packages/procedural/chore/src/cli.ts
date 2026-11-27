import { fileURLToPath } from 'node:url'
import { register } from './hook.ts'
import { run } from './run.ts'

register()

void run(fileURLToPath(import.meta.url), process.argv.slice(2))
