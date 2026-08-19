import { signIn } from '@hono/auth-js/react'
import useSWRImmutable from 'swr/immutable'
import { useAtomValue } from './core/share/atom'
import { me, busyAtom, debugAtom } from './core/chat'
import { modeAtom, matchAtom } from './room/play'
import { solo } from './room/solo'
import { agent, submitAsk } from './room/agent'
import { versus } from './multi/versus'
import { clockAtom, mmss } from './multi/clock'
const chip = 'h-9 cursor-pointer rounded-full bg-black/40 px-4 text-sm text-white backdrop-blur-sm'
export const Menu = () => {
        const { data } = useSWRImmutable('me', me)
        const seeking = useAtomValue(matchAtom)
        return (
                <div className="fixed top-3 right-3 z-10 flex items-center gap-2 opacity-60 hover:opacity-100">
                        {seeking ? <span className="text-sm text-white/80">{seeking}</span> : null}
                        {data ? (
                                <>
                                        <button onClick={solo} className={chip}>
                                                ひとり
                                        </button>
                                        <button onClick={agent} className={chip}>
                                                AI対戦
                                        </button>
                                        <button onClick={() => void versus()} className={chip}>
                                                マルチ
                                        </button>
                                </>
                        ) : (
                                <button onClick={() => void signIn()} className={chip}>
                                        ログイン
                                </button>
                        )}
                </div>
        )
}
export const Clock = () => {
        const c = useAtomValue(clockAtom)
        if (!c) return null
        return (
                <div className="pointer-events-none fixed inset-x-0 top-3 z-10 flex justify-center gap-6 font-mono text-sm text-white/80">
                        <span>▲ {mmss(c.sente)}</span>
                        <span>△ {mmss(c.gote)}</span>
                </div>
        )
}
export const Ask = () => {
        const mode = useAtomValue(modeAtom)
        const busy = useAtomValue(busyAtom)
        if (mode !== 'agent') return null
        return (
                <form onSubmit={submitAsk} className="fixed right-3 bottom-3 z-10 flex gap-2 opacity-50 focus-within:opacity-100">
                        <input name="q" placeholder="ひとこと" className="h-9 w-40 rounded-full bg-black/40 px-4 text-sm text-white outline-none backdrop-blur-sm" />
                        <button disabled={busy} className="h-9 cursor-pointer rounded-full bg-black/40 px-4 text-sm text-white backdrop-blur-sm disabled:opacity-40">
                                送る
                        </button>
                </form>
        )
}
export const Debug = () => {
        const lines = useAtomValue(debugAtom)
        if (!lines.length) return null
        return (
                <div className="pointer-events-none fixed top-2 left-2 z-10 font-mono text-[10px] leading-4 text-white/30">
                        {lines.map((line, i) => (
                                <p key={i}>{line}</p>
                        ))}
                </div>
        )
}
