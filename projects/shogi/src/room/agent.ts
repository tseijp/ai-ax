import { data } from 'ai-ax/src/action'
import { setAtom } from '../core/share/atom'
import { read, commit } from '../core/tree'
import { aiSide, other, LABELS } from '../core/side'
import { renderRows, renderHand } from '../core/text'
import { initial } from '../game'
import { sendChat } from '../actions'
import { connect, ALIAS } from './sync'
import { setPlay } from './play'
import { subtitleAtom } from '../core/chat'
import type { GameState } from '../game'
const brief = (s: GameState) => ['現在の盤面 (9筋→1筋):', ...renderRows(s), `先手持駒: ${renderHand(s.hands.sente)}`, `後手持駒: ${renderHand(s.hands.gote)}`].join('\n')
const send = (kifu: string) => {
        if (!kifu) return
        const s = read()
        if (s.winner) return void sendChat({ prompt: `${kifu} と指しました。これで詰みのはずです。\n${brief(s)}\n投了の一言をどうぞ。` })
        void sendChat({ prompt: `${kifu} と指しました。あなた(${LABELS[aiSide()]})の番です。\n${brief(s)}` })
}
export const agent = () => {
        setPlay('agent', { side: () => other(aiSide()), after: send })
        const { synced } = connect(ALIAS)
        setAtom(subtitleAtom, '')
        synced(() => {
                data().set('ai', Math.random() < 0.5 ? 'sente' : 'gote')
                commit(initial(), -1)
                if (aiSide() === 'sente') void sendChat({ prompt: `対局を開始しました。あなたが先手、人間が後手です。\n${brief(read())}\n初手をどうぞ。` })
        })
}
export const submitAsk = (e: any) => {
        e.preventDefault()
        const text = e.currentTarget.q.value.trim()
        e.currentTarget.q.value = ''
        if (text) void sendChat({ prompt: text })
}
