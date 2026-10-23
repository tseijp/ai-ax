import { z } from 'zod'
import { runChat } from './stream'
import type { Ai } from '../../../types'
export interface ChatActions {
        send_chat(input: { prompt: string }): Promise<string>
}
export const actions = <T extends object>(a: Ai<T>): Ai<T & ChatActions> => (a as any).client('send_chat', 'AI (Claude) へ prompt を送信して画面を操作させる。返答は AI chat UI へ streaming される', { prompt: z.string().describe('AI への指示文') })
export const wire = (ai: any) => ai.override('send_chat', ({ prompt }: { prompt: string }) => runChat(prompt))
