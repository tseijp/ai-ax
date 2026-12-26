import { RULES } from '@ai-ax/test-sim-play'
import { explore } from './explore.ts'
import { start } from './start.ts'
import type { Form } from '@ai-ax/test-sim-play'
import type { Input, World } from './start.ts'

export { hashOf } from './clock.ts'

export type { Fail, Report } from './note.ts'

export type { Input, World } from './start.ts'

export type { Form, Outcome, Region } from '@ai-ax/test-sim-play'

export const test = (given: Partial<World> = {}, forms: Form[] = []) => {
        const world: World = { rules: RULES, known: given.known ?? {}, skip: given.skip ?? [] }
        return {
                layer: () => ({ world, forms }),
                start(input: Input) {
                        const _t = start(world, input)
                        let _region: any = null
                        return { ..._t, forms, explore: async (range: { seed: number; turns?: number }) => (_region = await explore(_t, world, forms, range)), done: () => _t.done(_region) }
                },
        }
}
