import { data } from 'ai-ax/src/action'
import { setAtom } from '../core/share/atom'
import { subtitleAtom } from '../core/chat'
import { read, commit, observe } from '../core/tree'
import { initial } from '../game'
import { connect } from '../room/sync'
import { setPlay, matchAtom, epoch } from '../room/play'
import { solo } from '../room/solo'
import { seek, secret } from './match'
import { ready, reset, punch, watch } from './clock'
import { record } from './rate'
import type { Side } from '../game'
const id = crypto.randomUUID()
let seat: Side | '' = ''
let live = false
let done = false
const coin = (): Side => (Math.random() < 0.5 ? 'sente' : 'gote')
const claim = () => {
        const t = data()
        if (!live) return
        if (t.get('sente') === id) return void (seat = 'sente')
        if (t.get('gote') === id) return void (seat = 'gote')
        if (!t.get('sente') && !t.get('gote')) return void t.set(coin(), id)
        if (!t.get('sente')) return void t.set('sente', id)
        if (!t.get('gote')) return void t.set('gote', id)
        seat = ''
}
const finish = () => {
        const s = read()
        if (done || !live || !s.winner || !seat) return
        done = true
        record(s.winner === seat)
        setAtom(subtitleAtom, s.winner === seat ? 'あなたの勝ちです' : 'あなたの負けです')
}
const after = (kifu: string) => {
        if (kifu) punch()
}
const revive = (limit: number) => {
        if (!read().winner) return
        commit(initial(), -1)
        reset(limit)
        data().delete('sente')
        data().delete('gote')
}
const open = (room: string, limit: number, preferred: Side | '') => {
        seat = preferred
        live = false
        done = false
        const { synced } = connect(room, room)
        observe(claim)
        observe(finish)
        synced(() => {
                live = true
                revive(limit)
                if (preferred) data().set(preferred, id)
                claim()
                ready(limit)
        })
        watch()
}
export const versus = async () => {
        setPlay('versus', { side: () => seat, after })
        setAtom(subtitleAtom, '')
        const at = epoch
        const priv = !confirm('公開マッチングで対戦しますか？\n(キャンセル: あいことばで友達と対戦)')
        const limit = (confirm('10 分切れ負けにしますか？\n(キャンセル: 3 分切れ負け)') ? 600 : 180) * 1000
        if (priv) {
                const name = (prompt('あいことばを入力してください (同じあいことばの 2 人が同じ対局につながります)') ?? '').trim()
                if (!name) return solo()
                const room = await secret(name)
                if (at !== epoch) return
                return open(room, limit, '')
        }
        setAtom(matchAtom, '対戦相手を探しています…')
        const found = await seek(limit, () => at === epoch)
        setAtom(matchAtom, '')
        if (!found || at !== epoch) return
        open(found.room, limit, found.seat)
}
