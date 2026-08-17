import './style.css'
import { signIn } from '@hono/auth-js/react'
import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import useSWRImmutable from 'swr/immutable'
import { Canvas } from '@react-three/fiber'
import { Scene } from './scene'
import { createRenderer } from './setup'
import { useAtomValue } from './utils/share/atom'
import { boot, me, subtitleAtom, debugAtom, busyAtom } from './utils/chat'
import { pendingAtom, choosePromote, submitAsk } from './store'
const Subtitle = () => {
        const text = useAtomValue(subtitleAtom)
        const busy = useAtomValue(busyAtom)
        if (!text && !busy) return null
        return (
                <div className='pointer-events-none fixed inset-x-0 bottom-[6dvh] z-10 flex justify-center px-6'>
                        <p className='subtitle max-w-2xl text-center text-lg leading-relaxed text-white/95'>{text || '…'}</p>
                </div>
        )
}
const Debug = () => {
        const lines = useAtomValue(debugAtom)
        if (!lines.length) return null
        return (
                <div className='pointer-events-none fixed top-2 left-2 z-10 font-mono text-[10px] leading-4 text-white/30'>
                        {lines.map((line, i) => (
                                <p key={i}>{line}</p>
                        ))}
                </div>
        )
}
const Promote = () => {
        const pend = useAtomValue(pendingAtom)
        if (!pend) return null
        return (
                <div className='fixed inset-0 z-20 flex items-center justify-center bg-black/20'>
                        <div className='flex gap-8'>
                                <button onClick={() => choosePromote(true)} className='subtitle cursor-pointer rounded-full border border-white/30 bg-black/50 px-8 py-4 text-xl text-white backdrop-blur-sm'>
                                        成る
                                </button>
                                <button onClick={() => choosePromote(false)} className='subtitle cursor-pointer rounded-full border border-white/30 bg-black/50 px-8 py-4 text-xl text-white backdrop-blur-sm'>
                                        成らず
                                </button>
                        </div>
                </div>
        )
}
const Ask = () => {
        const busy = useAtomValue(busyAtom)
        return (
                <form onSubmit={submitAsk} className='fixed right-3 bottom-3 z-10 flex gap-2 opacity-50 focus-within:opacity-100'>
                        <input name='q' placeholder='ひとこと' className='h-9 w-40 rounded-full bg-black/40 px-4 text-sm text-white outline-none backdrop-blur-sm' />
                        <button disabled={busy} className='h-9 cursor-pointer rounded-full bg-black/40 px-4 text-sm text-white backdrop-blur-sm disabled:opacity-40'>
                                送る
                        </button>
                </form>
        )
}
const Game = () => {
        useEffect(boot, [])
        return (
                <main className='fixed inset-0 bg-black'>
                        <Canvas gl={createRenderer as any} camera={{ fov: 35 }}>
                                <Scene />
                        </Canvas>
                        <Subtitle />
                        <Debug />
                        <Promote />
                        <Ask />
                </main>
        )
}
const App = () => {
        const { data } = useSWRImmutable('me', me)
        if (!data)
                return (
                        <button onClick={() => void signIn()} className='mx-auto mt-[40dvh] block cursor-pointer rounded-lg bg-neutral-900 px-6 py-3 text-white'>
                                Google でログインして対局する
                        </button>
                )
        return <Game />
}
createRoot(document.getElementById('root')!).render(<App />)
