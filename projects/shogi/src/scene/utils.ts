import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import Stats from 'three/examples/jsm/libs/stats.module.js'
export const FpsStats = () => {
        const [stats] = useState(() => new Stats())
        useEffect(() => {
                document.body.appendChild(stats.dom)
                stats.dom.style.left = ''
                stats.dom.style.right = '0px'
                return () => void stats.dom.remove()
        }, [stats])
        useFrame(() => stats.update())
        return null
}
