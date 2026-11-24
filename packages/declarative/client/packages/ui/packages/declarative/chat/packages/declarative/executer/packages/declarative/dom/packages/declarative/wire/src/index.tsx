import { LLM_PATH } from '@ai-ax/share'
import { patch, snap } from '@ai-ax/client-ui-share'
import type { Talk } from '@ai-ax/client-ui-chat-share'

export const createWire = () => {
        let _abort: AbortController | null = null
        const _write = (text: string, isDone: boolean) => {
                const talk: Talk[] = snap().talk ?? []
                const last = talk[talk.length - 1]
                patch({ talk: [...talk.slice(0, -1), { ...last, text: last.text + text }], busy: !isDone }, true)
        }
        const _drain = async (res: Response) => {
                const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
                for (let part = await reader.read(); !part.done; part = await reader.read()) _write(part.value, false)
        }
        return {
                post(body: object, path: string = LLM_PATH) {
                        _abort = new AbortController()
                        return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: _abort.signal })
                                .then((res) => (res.ok ? _drain(res) : res.text().then((text) => _write(text, false))))
                                .then(() => _write('', true), (error) => _write(`\n${String(error?.message ?? error)}`, true))
                },
                stop: () => void _abort?.abort(),
        }
}
