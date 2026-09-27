import type { Command, CommandConfig, Habit } from './types'
export type { Command, CommandConfig, Habit } from './types'
export const createCommands = (config: CommandConfig) => {
        let cache: Habit[] = []
        let last = ''
        let wired: Command[] = []
        const partOf = () => Math.floor(new Date().getHours() / 6)
        const note = (name: string) => {
                const part = partOf()
                const after = last
                const hit = cache.find((h) => h.name === name && h.part === part && h.after === after)
                if (hit) hit.count += 1
                if (!hit) cache.push({ name, part, after, count: 1 })
                last = name
                void config.store.save({ name, part, after })
        }
        const scoreOf = (name: string) => cache.reduce((s, h) => (h.name === name ? s + h.count * (h.part === partOf() ? 2 : 1) * (h.after === last ? 2 : 1) : s), 0)
        const order = (items: Command[]) => [...items].sort((a, b) => scoreOf(b.name) - scoreOf(a.name))
        const commands = () => {
                if (wired.length === 0) wired = config.deck.map((c) => ({ ...c, run: () => (note(c.name), c.run()) }))
                return order(wired)
        }
        const hello = () => {
                const deck = commands()
                const pool = deck.filter((c) => config.starters().includes(c.name))
                const picks = [...new Set([...config.pinned(), ...pool.map((c) => c.name)])].flatMap((n) => deck.filter((c) => c.name === n))
                return { ...config.greet, prompts: picks.map((c) => ({ label: c.label ?? c.name, prompt: `/${c.name}` })) }
        }
        const hints = (msgs: any[]): Command[] => config.hinted(msgs).flatMap((n) => commands().filter((c) => c.name === n))
        const prime = async () => {
                cache = await config.store.list()
        }
        return { commands, hello, hints, prime }
}
export type Commands = ReturnType<typeof createCommands>
