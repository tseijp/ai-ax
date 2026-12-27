import { fire } from '@ai-ax/client-share'
import { AREA } from '@ai-ax/client-ai-share'

const _FEMALE = ['Kyoko', 'O-Ren', 'Nanami', 'Ayumi', 'Haruka', 'Sayaka', 'Samantha', 'Zira', 'Aria', 'Jenny', 'Ava', 'Sonia', 'Google 日本語', 'Google US English']

const _MALE = ['Otoya', 'Ichiro', 'Keita', 'David', 'Mark', 'Guy', 'Alex', 'Daniel', 'Fred', 'Andrew', 'Brian']

const _LANG = 'ja-JP'

export const createVoice = () => {
        let _recognizer: any = null
        let _mic: 'off' | 'on' | 'ending' | 'again' = 'off'
        let _isResting = false
        let _pending = 0
        let _epoch = 0
        const _api = () => (typeof speechSynthesis === 'undefined' ? null : speechSynthesis)
        const _voiceOf = (lang: string) => {
                const _match = (_api()?.getVoices() ?? []).filter((voice) => voice.lang.replace('_', '-').startsWith(lang.slice(0, 2)))
                return _match.find((voice) => _FEMALE.some((name) => voice.name.includes(name))) ?? _match.find((voice) => !_MALE.some((name) => voice.name.includes(name))) ?? _match[0] ?? null
        }
        const _settle = () => {
                if (!_isResting || _pending > 0) return
                _isResting = false
                fire(AREA, { type: 'spoken' })
        }
        const _ended = (epoch: number) => () => {
                if (epoch !== _epoch) return
                _pending--
                _settle()
        }
        const _heard = (e: any) => {
                const _finals: any[] = Array.from(e.results).slice(e.resultIndex)
                const _text = _finals.filter((result) => result.isFinal).map((result) => result[0].transcript).join('')
                if (_text !== '') fire(AREA, { type: 'heard', text: _text })
        }
        const _start = () => {
                _mic = 'on'
                _recognizer.start()
        }
        const _quiet = () => {
                if (_mic === 'again') return _start()
                _mic = 'off'
                fire(AREA, { type: 'quiet' })
        }
        const _create = () => {
                const _Recognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
                if (!_Recognition) return null
                return Object.assign(new _Recognition(), { lang: _LANG, continuous: true, interimResults: false, onresult: _heard, onend: _quiet })
        }
        return {
                listen(isOn: boolean) {
                        if (_mic !== 'off') _mic = !isOn ? 'ending' : _mic === 'ending' ? 'again' : _mic
                        if (!isOn) return void _recognizer?.stop()
                        _recognizer ??= _create()
                        if (!_recognizer) return _quiet()
                        if (_mic === 'off') _start()
                },
                speak(parts: [text: string, lang: string][]) {
                        const _lib = _api()
                        if (!_lib) return
                        parts.forEach(([text, lang]) => {
                                const _utter = Object.assign(new SpeechSynthesisUtterance(text), { lang, voice: _voiceOf(lang) })
                                _utter.onend = _utter.onerror = _ended(_epoch)
                                _pending++
                                _lib.speak(_utter)
                        })
                },
                rest() {
                        _isResting = true
                        _settle()
                },
                hush() {
                        _epoch++
                        _pending = 0
                        _isResting = false
                        _api()?.cancel()
                },
        }
}
