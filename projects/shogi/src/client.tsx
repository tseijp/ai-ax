import './style.css'
import { lazy, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { useAtomValue } from './core/share/atom'
import { subtitleAtom, busyAtom } from './core/chat'
import { pendingAtom, choosePromote, trackPointer } from './clicks'
import { solo } from './room/solo'
import { Menu, Clock, Ask, Debug } from './hud'
const Scene = lazy(() => import('./scene').then((m) => ({ default: m.Scene })))
const Subtitle = () => {
        const text = useAtomValue(subtitleAtom)
        const busy = useAtomValue(busyAtom)
        if (!text && !busy) return null
        return (
                <div className="pointer-events-none fixed inset-x-0 bottom-[6dvh] z-10 flex justify-center px-6">
                        <p className="subtitle max-w-2xl text-center text-lg leading-relaxed text-white/95">{text || '…'}</p>
                </div>
        )
}
const Promote = () => {
        const pend = useAtomValue(pendingAtom)
        if (!pend) return null
        return (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/20">
                        <div className="flex gap-8">
                                <button onClick={() => choosePromote(true)} className="subtitle cursor-pointer rounded-full border border-white/30 bg-black/50 px-8 py-4 text-xl text-white backdrop-blur-sm">
                                        成る
                                </button>
                                <button onClick={() => choosePromote(false)} className="subtitle cursor-pointer rounded-full border border-white/30 bg-black/50 px-8 py-4 text-xl text-white backdrop-blur-sm">
                                        成らず
                                </button>
                        </div>
                </div>
        )
}
const App = () => {
        useEffect(solo, [])
        return (
                <main className="fixed inset-0 bg-black" onPointerEnter={trackPointer(true)} onPointerLeave={trackPointer(false)}>
                        <Suspense fallback={null}>
                                <Scene />
                        </Suspense>
                        <Subtitle />
                        <Debug />
                        <Promote />
                        <Ask />
                        <Menu />
                        <Clock />
                </main>
        )
}
createRoot(document.getElementById('root')!).render(<App />)
