import { ago, caption, weave } from './utils'
import type { HistoryConfig, HistoryTalk } from './types'
export type { HistoryConfig, HistoryStore, HistoryTalk } from './types'
export const createHistory = (config: HistoryConfig) => {
        let chatId: string = crypto.randomUUID()
        let seq = 0
        let past: any[] = []
        const reset = () => {
                chatId = crypto.randomUUID()
                seq = 0
                past = []
                config.show([])
        }
        const list = async () => (await config.store.list()).map((r: any) => ({ ...r, when: ago(r.updatedAt) }))
        const load = async (id: string) => {
                const log = await config.store.load(id)
                const woven: HistoryTalk[] = weave(log.talks, log.tools).map((t: any) => ({ prompt: t.prompt, reply: t.reply, tools: t.names }))
                chatId = id
                seq = [...log.talks, ...log.tools].reduce((m: number, r: any) => Math.max(m, r.seq), 0)
                past = woven.flatMap((t) => [
                        { role: 'user', content: t.prompt },
                        { role: 'assistant', content: t.reply },
                ])
                config.show(woven)
        }
        const keep = (prompt: string, items: any[], model = '') => {
                const said = items.filter((it: any) => !it.error)
                const reply = said
                        .map((it: any) => it.text)
                        .filter((s: string) => s !== '')
                        .join('\n\n')
                if (reply === '') return
                const used = said.flatMap((it: any) => it.tools.map((t: any) => t.name))
                past = [...past, { role: 'user', content: prompt }, { role: 'assistant', content: reply }]
                const at = seq + 1
                seq = at + used.length
                void config.store.save(chatId, { title: caption(prompt), seq: at, prompt, reply, model, tools: used.map((name: string, i: number) => ({ seq: at + 1 + i, name })) })
        }
        const wrap = <T extends { send: any }>(base: T): T => ({
                ...base,
                send: async (input: any, update?: (u: any) => void) => {
                        const items = await base.send({ ...input, messages: past.slice(-40) }, update)
                        keep(input.prompt, items, input.model)
                        return items
                },
        })
        return { wrap, reset, load, list }
}
export type History = ReturnType<typeof createHistory>
