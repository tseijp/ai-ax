import { TRACKS } from '@ai-ax/share'
import { gridSpot } from './grid.ts'
import { edgeSpot, freeOf, listSpot } from './list.ts'
import { mobileSpot } from './mobile.ts'
import type { Probe, Scene } from '@ai-ax/client-ui-slide-share'

const _NONE: Probe = { spot: null, marks: [] }

const _isSideways = ({ inner, x, y }: Scene) => {
        const gapOf = ({ top, bottom }: { top: number; bottom: number }) => (y < top ? top - y : y > bottom ? y - bottom : 0)
        const near = freeOf(inner!).sort((a, b) => gapOf(a.rect) - gapOf(b.rect))[0]?.rect
        return !!near && Math.abs((x - (near.left + near.right) / 2) / near.width) >= Math.abs((y - (near.top + near.bottom) / 2) / near.height)
}

export const itemSpot = (scene: Scene): Probe => {
        const { root, inner, sec } = scene
        if (root && root.metrics.tracks < TRACKS) return mobileSpot(scene)
        if (inner && !root) return listSpot(inner, scene.y)
        if (inner && _isSideways(scene)) return gridSpot(scene, true)
        if (inner) return { ...listSpot(inner, scene.y), grid: root!.metrics }
        if (root) return gridSpot(scene)
        if (sec) return edgeSpot(scene)
        return _NONE
}

export const sectionSpot = (scene: Scene): Probe => (scene.sec ? edgeSpot(scene) : _NONE)
