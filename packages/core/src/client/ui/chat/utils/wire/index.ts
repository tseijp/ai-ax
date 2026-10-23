import { runChat } from '../stream'
export const wire = (ai: any) => ai.override('send_chat', ({ prompt }: { prompt: string }) => runChat(prompt))
