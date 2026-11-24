import { LLM_PATH } from '@ai-ax/share'
import { fire } from '@ai-ax/client-ui-share'
import { AREA } from '@ai-ax/client-ui-chat-share'

export const createWire = () => {
        let _abort: AbortController | null = null
        let _raw = ''
        const _say = (raw: string, isDone: boolean, isError = false) => void fire(AREA, { type: 'stream', raw, isDone, isError })
        const _drain = async (res: Response) => {
                const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
                for (let part = await reader.read(); !part.done; part = await reader.read()) _say((_raw += part.value), false)
                _say(_raw, true)
        }
        return {
                post(body: object, path: string = LLM_PATH) {
                        const abort = (_abort = new AbortController())
                        _raw = ''
                        return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: abort.signal })
                                .then((res) => (res.ok ? _drain(res) : res.text().then((raw) => _say(raw, true, true))))
                                .catch((error) => (abort.signal.aborted ? _say(_raw, true) : _say(String(error?.message ?? error), true, true)))
                },
                stop: () => void _abort?.abort(),
        }
}
