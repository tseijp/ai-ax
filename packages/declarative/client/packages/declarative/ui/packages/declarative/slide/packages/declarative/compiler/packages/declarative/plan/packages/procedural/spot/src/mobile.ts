import { edgeLine } from '@ai-ax/client-ui-slide-share'
import { edgeOf, freeOf, listSpot, slotOf } from './list.ts'
import type { Kid, Probe, Scene } from '@ai-ax/client-ui-slide-share'

interface Ctx {
        scene: Scene
        sid: string
        edge: string
        above: Kid | null
        below: Kid | null
}

type Rule = [when: (ctx: Ctx) => boolean, then: (ctx: Ctx) => Probe]

const _keyOf = ({ sid }: Ctx, kid: Kid) => `${sid}:${kid.id}`

const _isOver = ({ scene }: Ctx) => {
        const kids = scene.inner ? freeOf(scene.inner) : []
        const index = slotOf(kids, scene.y)
        if (!scene.inner) return false
        return scene.inner.key === scene.own || (index > 0 && index < kids.length)
}

const _row = ({ scene }: Ctx) => listSpot(scene.root!, scene.y)

const _tail = ({ above }: Ctx) => listSpot(above!.inner!, Infinity)

const _head = ({ below }: Ctx) => listSpot(below!.inner!, -Infinity)

const _RULES: Rule[] = [
        [(ctx) => ctx.edge !== '', ({ scene, sid, edge }) => ({ spot: { kind: 'section', before: edge === 'top' ? sid : scene.sec!.next }, marks: [], line: edgeLine(scene.sec!.rect, edge) })],
        [({ scene }) => scene.isGroup, _row],
        [_isOver, ({ scene }) => listSpot(scene.inner!, scene.y)],
        [(ctx) => !!ctx.above && _keyOf(ctx, ctx.above) === ctx.scene.own, _tail],
        [(ctx) => !!ctx.below && _keyOf(ctx, ctx.below) === ctx.scene.own, _head],
        [({ above }) => !!above?.inner, _tail],
        [({ above }) => !!above, (ctx) => ({ spot: { kind: 'wrap', target: _keyOf(ctx, ctx.above!), side: 'bottom' }, marks: [], line: edgeLine(ctx.above!.rect, 'bottom') })],
        [({ below }) => !!below?.inner, _head],
        [({ below }) => !!below, (ctx) => ({ spot: { kind: 'wrap', target: _keyOf(ctx, ctx.below!), side: 'top' }, marks: [], line: edgeLine(ctx.below!.rect, 'top') })],
        [() => true, _row],
]

export const mobileSpot = (scene: Scene): Probe => {
        const index = slotOf(scene.root!.kids, scene.y)
        const ctx: Ctx = { scene, sid: scene.root!.key, edge: edgeOf(scene), above: scene.root!.kids[index - 1] ?? null, below: scene.root!.kids[index] ?? null }
        return _RULES.find(([when]) => when(ctx))![1](ctx)
}
