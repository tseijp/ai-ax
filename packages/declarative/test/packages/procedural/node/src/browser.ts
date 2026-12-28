type Told = [status: number, isOpen: boolean, isSynced: boolean, lasts: number]

// @NOTE network の先の server の状態。broken は partyserver の実際の挙動で、開けない room の websocket も 1 度 accept して、error を送ってから close する
const _SERVERS: Record<string, Told> = { well: [404, true, true, Infinity], down: [0, false, false, 0], broken: [500, true, false, 5], crash: [404, true, true, 1000], denied: [403, false, false, 0] }

const _REPLY = new Uint8Array([0, 1, 2, 0, 0]).buffer

const _GLOBAL: any = globalThis

// @NOTE y-partyserver も device を使う code も、load した時の class と作成した instance を保持し続けるので、class は 1 つだけ作り、処理は現在の window へ委譲する
const _Socket: any = function () {
        return _GLOBAL.window.dialed()
}

const _Recognition: any = function (this: any) {
        Object.assign(this, { start: () => _GLOBAL.window.started(this), stop: () => _GLOBAL.window.stopped() })
}

const _Utterance: any = function (this: any, text: string) {
        this.text = text
}

const _Item: any = function (kinds: any) {
        return Promise.all(['text/plain', 'text/html'].map((kind) => kinds[kind].then((blob: Blob) => blob.text())))
}

const _looked = (html: string) => JSON.parse((html.match(/data-ai-ax="([^"]*)"/)?.[1] ?? '[]').replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)))

// @NOTE browser にしか無い API の mock。1 つの tab の visibility、network の先、clipboard、mic、読み上げ、LLM の response の stream を持ち、時刻は tab を開いた時からの ms
export const createBrowser = () => {
        const calls: number[] = []
        const joins: number[] = []
        const posts: any[] = []
        const clip = { text: '', looks: [] as any[][] }
        const mic = { self: null as any, isOn: false, isEnding: false }
        const voice = { queue: [] as any[], gone: [] as any[], late: 0 }
        const _heard: Record<string, (() => any)[]> = {}
        const _live = new Set<any>()
        const _from = Date.now()
        let _server = 'well'
        const _listen = (name: string, job: () => any) => void (_heard[name] ??= []).push(job)
        const _page = { visibilityState: 'visible', activeElement: null, addEventListener: _listen, removeEventListener: () => {} }
        const _ended = (on: any, code: number) => {
                if (!_live.delete(on)) return
                on.readyState = 3
                on.tell('close', { code })
        }
        // @NOTE response の stream は、最初の part、end、cut で 200 として開き、refuse なら開かずに reject する
        const _flowing = (job: (feed: any) => any) => {
                const _stream = posts.at(-1)
                if (!_stream?.isOpen) return
                if (!_stream.isSent) _stream.took(new Response(_stream.made))
                _stream.isSent = true
                job(_stream.feed)
        }
        const _window = {
                addEventListener: _listen,
                removeEventListener: () => {},
                location: { host: 'x.example', protocol: 'https:', reload: () => {} },
                SpeechRecognition: _Recognition,
                stopped: () => void (mic.isEnding = mic.isOn),
                started(self: any) {
                        if (mic.isOn) throw new DOMException('recognition has already started', 'InvalidStateError')
                        Object.assign(mic, { self, isOn: true, isEnding: false })
                },
                dialed() {
                        const _jobs: Record<string, ((event: any) => any)[]> = {}
                        const [, _isOpen, _isSynced, _lasts] = _SERVERS[_server]
                        const _on: any = { readyState: 0, OPEN: 1, addEventListener: (name: string, job: any) => void (_jobs[name] ??= []).push(job), tell: (name: string, event: any) => _jobs[name]?.forEach((job) => job(event)), send: () => {}, close: () => setTimeout(() => _ended(_on, 1000)) }
                        calls.push(Date.now() - _from)
                        _live.add(_on)
                        setTimeout(() => {
                                if (!_isOpen || !_live.has(_on)) return _ended(_on, 1006)
                                _on.readyState = 1
                                _on.tell('open', {})
                                _on.tell('message', { data: _isSynced ? _REPLY : '{"error":"store corrupt"}' })
                                if (_isSynced) joins.push(Date.now() - _from)
                                if (_lasts < Infinity) setTimeout(() => _ended(_on, 1011), _lasts)
                        }, 20)
                        return _on
                },
        }
        Object.defineProperty(_GLOBAL, 'navigator', { configurable: true, value: { clipboard: { writeText: (text: string) => void Object.assign(clip, { text, looks: [] }), write: ([item]: any[]) => item.then(([text, html]: string[]) => void Object.assign(clip, { text, looks: _looked(html) })) } } })
        Object.assign(_GLOBAL, { window: _window, document: _page, location: _window.location, WebSocket: _Socket, BroadcastChannel: undefined, ClipboardItem: _Item, SpeechSynthesisUtterance: _Utterance })
        _GLOBAL.fetch = async (_: string, init: any = {}) => {
                if (init.method !== 'POST') calls.push(Date.now() - _from)
                if (init.method !== 'POST') return _SERVERS[_server][0] ? { status: _SERVERS[_server][0] } : Promise.reject(new Error('failed to fetch'))
                const _held: any = { body: JSON.parse(init.body), isOpen: true, isSent: false }
                const _gone = new DOMException('aborted', 'AbortError')
                _held.made = new ReadableStream({ start: (feed) => void (_held.feed = feed) })
                init.signal?.addEventListener('abort', () => void (_held.isOpen && ((_held.isOpen = false), _held.lost(_gone), _held.feed.error(_gone))))
                posts.push(_held)
                return new Promise((took, lost) => void Object.assign(_held, { took, lost }))
        }
        _GLOBAL.speechSynthesis = { speak: (said: any) => void voice.queue.push(said), cancel: () => void voice.gone.push(...voice.queue.splice(0)), getVoices: () => [] }
        return {
                calls,
                joins,
                posts,
                clip,
                mic,
                voice,
                far(to: string) {
                        _server = to === 'blink' ? 'well' : to
                        ;[..._live].forEach((on) => _ended(on, 1006))
                },
                see(state: string) {
                        _page.visibilityState = state
                        _heard.visibilitychange?.forEach((job) => job())
                },
                online: () => void _heard.online?.forEach((job) => job()),
                part: (text: string) => _flowing((feed) => feed.enqueue(new TextEncoder().encode(text))),
                end: () => _flowing((feed) => void (feed.close(), (posts.at(-1).isOpen = false))),
                cut: () => _flowing((feed) => void (feed.error(new Error('cut')), (posts.at(-1).isOpen = false))),
                refuse(status: number, text = '') {
                        const _stream = posts.at(-1)
                        if (!_stream?.isOpen || _stream.isSent) return
                        _stream.isOpen = false
                        _stream.took(new Response(text, { status }))
                },
                hear: (text: string) => void (mic.isOn && mic.self.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: text }], { isFinal: true })] })),
                quiet: () => void (mic.isOn && (Object.assign(mic, { isOn: false, isEnding: false }), mic.self.onend?.())),
                said: () => void voice.queue.shift()?.onend?.(),
                gone: () => void (voice.late < voice.gone.length && voice.gone[voice.late++].onerror?.()),
        }
}
