import useBaseUrl from '@docusaurus/useBaseUrl'
import { useEffect, useRef } from 'react'
import { press } from '../press'
import list from './shot.json'

interface ShotProps {
        name: string
        alt?: string
}

interface Entry {
        isPair: boolean
}

export const Shot = ({ name, alt = '' }: ShotProps) => {
        const under = useRef<HTMLImageElement>(null)
        const over = useRef<HTMLImageElement>(null)
        const full = useBaseUrl(`/shot/${name}.png`)
        const part = useBaseUrl(`/shot/${name}.part.png`)
        const isPair = !!(list as Record<string, Entry>)[name]?.isPair
        useEffect(() => {
                const dropUnder = press.add(under.current!)
                const dropOver = over.current ? press.add(over.current, under.current) : null
                return () => {
                        dropOver?.()
                        dropUnder()
                }
        }, [])
        return (
                <figure className="ax-shot">
                        <img ref={under} src={isPair ? part : full} alt={isPair ? '' : alt} width={1280} height={800} />
                        {isPair && <img className="ax-over" ref={over} src={full} alt={alt} width={1280} height={800} />}
                </figure>
        )
}
