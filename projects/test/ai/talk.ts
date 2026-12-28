import { chat } from 'ai-ax/client/ai'
import { connect, patch, snap } from 'ai-ax/client/share'
import { worldOf } from '../sim.ts'

export const RULES: Record<string, string> = {
        halt: '停止すると、response の stream も abort される',
        aloud: '読み上げは、人が操作するか話しかけるまで、途中で停止しない',
        wire: 'response を待っている表示は、通信中の状態と一致する',
        ear: '読み上げ中は mic が off になり、閉じた window の mic と読み上げは停止している',
        mic: 'mic の表示は、最後に要求した device の状態と一致する',
        shut: '閉じた window から、AI へ送信しない',
        typed: '入力中の文字は、送信した時、文字で command を選択した時、自分で削除した時だけ消える',
        asked: '送信した質問は、会話を切り替えるまで画面から消えない',
        same: '画面の会話は、保存した同じ会話と一致し、別の会話が混在しない',
        list: '一覧の取得に失敗しても、前の一覧は消えない',
}

const STORE = { list: 'list', load: 'load', keep: 'keep', habits: 'habits', habit: 'habit' }

const DECK = [
        { name: 'new', label: 'New', kind: 'new' },
        { name: 'resume', label: 'Resume', kind: 'resume' },
        { name: 'sum', label: 'Sum', prompt: 'SUM' },
        { name: 'undo', label: 'Undo', call: 'undo' },
]

const HANDS = ['open', 'close', 'toggle', 'stop', 'voice', 'listen', 'submit', 'draft', 'key', 'command', 'send']

const FARS = ['part', 'end', 'cut', 'refuse', 'hear', 'quiet', 'said', 'gone']

const [WORD, MOST] = ['hey', 200]

type Move = [form: string, input: any]

const plain = JSON.stringify

const copied = (value: any) => JSON.parse(plain(value))

const saved = (prompt: string, reply: string, seq = 1) => ({ prompt, reply, seq, tools: [] })

const FRESH = copied(snap().chat)

const settle = async () => {
        for (let at = 0; at < 8; at++) await new Promise((done) => setImmediate(done))
}

// @NOTE node は chat の window。compiler、executor、mic と読み上げと通信の処理は実装をそのまま使い、browser の API だけを framework の mock にする。form は人の操作 (HANDS) と、browser と server の側で発生する event (FARS と answer)
const createWindow = (tab: any) => {
        const [held, calls]: [Record<string, any[]>, any[]] = [{ A: [saved('pa', 'ra')], B: [saved('pb', 'rb')] }, []]
        const answerOf = ({ name, input }: any) => {
                if (name === 'keep') held[input.chat] = [...(held[input.chat] ?? []), saved(input.prompt, input.reply, input.seq)]
                if (name === 'list') return Object.entries(held).map(([id, rows]) => ({ id, title: rows[0].prompt, at: 0 }))
                return name === 'load' ? held[input.chat] : []
        }
        connect({ snap: () => ({ file: '' }), subscribe: () => () => {}, set: () => {}, call: (name, input) => new Promise((took, lost) => void calls.push({ name, input, took, lost })) })
        patch({ chat: copied(FRESH) }, true)
        chat.dispatch({ type: 'boot', deck: DECK, store: STORE })
        return {
                ...Object.fromEntries(HANDS.map((type) => [type, (input: object) => Promise.resolve(chat.dispatch({ type, ...input })).then(settle)])),
                ...Object.fromEntries(FARS.map((name) => [name, ({ text, status }: any) => Promise.resolve(tab[name](text ?? status)).then(settle)])),
                async answer({ at, isLost }: any) {
                        const [call] = calls.splice(at, 1)
                        if (isLost) call.lost(new Error('lost'))
                        else call.took(answerOf(call))
                        await settle()
                },
                dump: () => {
                        const [stream, { isOn, isEnding }] = [tab.posts.at(-1), tab.mic]
                        return copied({ chat: snap().chat, room: { sent: tab.posts.length, isFlowing: !!stream?.isOpen, isSent: !!stream?.isSent, isOn, isEnding, say: tab.voice.queue.length, cuts: tab.voice.gone.length, gone: tab.voice.gone.length - tab.voice.late, calls: calls.map(({ name, input }) => ({ name, input })), saved: held } })
                },
        }
}

const byHand = ({ chat: { isOpen, list } }: any): Move[] => {
        if (!isOpen) return [['open', {}], ['send', { text: 'agent' }]]
        return [
                ...['close', 'toggle', 'stop', 'voice', 'listen', 'submit'].map((type): Move => [type, {}]),
                ...[WORD, '/', '/s', ''].map((text): Move => ['draft', { text }]),
                ...['Enter', 'Escape', 'ArrowDown'].map((key): Move => ['key', { key }]),
                ...['new', 'resume', 'undo', 'sum', ...(list ?? []).map((it: any) => it.name)].map((name): Move => ['command', { name }]),
                ['send', { text: 'agent' }],
        ]
}

// @NOTE isLate は、完了を通知するだけの event (response の受信、stream の終了、mic の停止、読み上げの終了)。simulation の最後に全て完了させるために使う
const byRoom = ({ chat: { draft }, room }: any, isLate = false): Move[] => [
        ...room.calls.flatMap((_: any, at: number): Move[] => [['answer', { at, isLost: false }], ...(isLate ? [] : [['answer', { at, isLost: true }] as Move])]),
        ...(room.isFlowing ? ([...(isLate ? [] : [['part', { text: `r${room.sent}\nmo` }], ['cut', {}], ...(room.isSent ? [] : [['refuse', { status: 529 }]])]), ['end', {}]] as Move[]) : []),
        ...(room.isOn ? ([...(isLate || room.isEnding || draft.includes('voice') ? [] : [['hear', { text: 'voice' }]]), ['quiet', {}]] as Move[]) : []),
        ...(room.say > 0 ? [['said', {}] as Move] : []),
        ...(room.gone > 0 ? [['gone', {}] as Move] : []),
]

const nameOf = ({ room }: any, [form, input]: Move) => (form === 'answer' ? `${input.isLost ? 'lost' : 'ok'} ${room.calls[input.at].name}` : plain({ type: form, ...input }))

const wordsOf = ({ chat: { talk } }: any, role: string): string[] => talk.filter((it: any) => it.role === role && !it.isError).map((it: any) => it.text)

const verdictsOf = (was: any, name: string, now: any): [axis: string, isKept: boolean][] => {
        const [{ chat: old }, { chat, room }] = [was, now]
        const [isSent, isPicked] = [room.sent > was.room.sent, old.list && /Enter|Escape|command/.test(name)]
        const isGone = old.draft.startsWith(WORD) && !chat.draft.startsWith(WORD)
        const isHeard = room.isOn && !room.isEnding
        const isStill = !room.isFlowing && !room.calls.some((it: any) => /load|keep/.test(it.name))
        const [kept, shown] = [(room.saved[chat.id] ?? []).flatMap((it: any) => [it.prompt, it.reply]), [...wordsOf(now, 'user'), ...wordsOf(now, 'agent')]]
        const others = Object.keys(room.saved).filter((id) => id !== chat.id).flatMap((id) => room.saved[id].map((it: any) => it.reply)).filter((it) => !kept.includes(it))
        return [
                ['wire', chat.isBusy === room.isFlowing],
                ['halt', !/"type":"stop"/.test(name) || !room.isFlowing],
                ['aloud', room.cuts === was.room.cuts || [...HANDS, 'hear'].some((type) => name.startsWith(`{"type":"${type}"`))],
                ['ear', !(isHeard && room.say > 0) && (chat.isOpen || (!isHeard && room.say === 0))],
                ['mic', room.isEnding || chat.isListening === room.isOn],
                ['shut', !isSent || chat.isOpen],
                ['typed', !isGone || /draft/.test(name) || isPicked || (isSent && wordsOf(now, 'user').at(-1) === old.draft)],
                ['asked', chat.id !== old.id || /new|load/.test(name) || (/Enter|submit/.test(name) && old.draft.startsWith('/')) || wordsOf(was, 'user').every((it) => wordsOf(now, 'user').includes(it))],
                ['same', !isStill || (kept.every((it: string) => shown.includes(it)) && !others.some((it) => shown.includes(it)))],
                ['list', !/lost list/.test(name) || chat.chats.length >= old.chats.length],
        ]
}

export const { world, start } = worldOf(RULES)

export const sim = ({ title }: { title: string }) => {
        const t = start(title, { window: () => createWindow(t.browser()) })
        const tab = t.node('chat', 'window')
        let region: any = null
        const played = async (was: any, move: Move) => {
                const { error } = await tab.feed({ form: move[0], input: move[1] })
                const now = await tab.dump()
                if (error) throw new Error(`${move[0]}: ${error}`)
                verdictsOf(was, nameOf(was, move), now).forEach(([axis, isKept]) => t.check(axis, isKept, undefined, isKept || [now.chat.talk, now.chat.draft, now.room]))
                return now
        }
        t.tame()
        return {
                ...t,
                async explore({ seed, turns }: { seed: number; turns: number }) {
                        region = { seed, turns, use: 'calm', event: 'small', text: 'plain' }
                        const { below, pick } = t.rand(seed)
                        await tab.boot()
                        let [now, left] = [await tab.dump(), MOST]
                        // @NOTE 半分は browser と server の側の event を選ぶ。人の操作だけに偏ると、response も読み上げも完了まで進まない
                        for (let turn = 0; turn < turns; turn++) now = await played(now, pick(byRoom(now).length > 0 && below(2) ? byRoom(now) : byHand(now)))
                        if (now.chat.isOpen) now = await played(now, ['close', {}])
                        for (; left > 0 && byRoom(now, true).length > 0; left--) now = await played(now, byRoom(now, true)[0])
                        t.check('ear', left > 0, undefined, now.room)
                        await tab.kill()
                },
                done: () => t.done(region),
        }
}
