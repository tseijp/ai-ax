import { register } from './hook.ts'

register()

const { run } = await import('./run.ts')

void run(process.argv.slice(2))
