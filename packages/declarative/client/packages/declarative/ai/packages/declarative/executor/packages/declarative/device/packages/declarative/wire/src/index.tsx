import { LLM_PATH } from '@ai-ax/share'
import { fire, put } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ai-share'

export const createWire = () => {
        let _abort: AbortController | null = null
        let _raw = ''
        const _say = (raw: string, isDone: boolean, isError = false) => void fire(AREA, { type: 'stream', raw, isDone, isError })
        const _drain = async (res: Response) => {
                const _reader = res.body!.pipeThrough(new TextDecoderStream()).getReader()
                for (let part = await _reader.read(); !part.done; part = await _reader.read()) _say((_raw += part.value), false)
                _say(_raw, true)
        }
        return {
                fresh: () => put(AREA, { id: crypto.randomUUID() }),
                post(body: object, path: string = LLM_PATH) {
                        const _cut = (_abort = new AbortController())
                        _raw = ''
                        return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: _cut.signal })
                                .then((res) => (res.ok ? _drain(res) : res.text().then((raw) => _say(raw || `${res.status}`, true, true))))
                                .catch((error) => _say(_cut.signal.aborted ? _raw : `${_raw}\n[error] ${error?.message ?? error}`, true))
                },
                stop: () => void _abort?.abort(),
        }
}
