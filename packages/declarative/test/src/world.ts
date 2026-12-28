import { createBrowser } from '@ai-ax/test-node'
import { test as simulated } from '@ai-ax/test-sim'
import type { Form, Input, World } from '@ai-ax/test-sim'

// @NOTE export は test の 1 つだけ。browser にしか無い API の mock は、export せずに start の返り値から使う
export const test = (given: Partial<World> = {}, forms: Form[] = []) => {
        const _world = simulated(given, forms)
        return { ..._world, start: (input: Input) => ({ ..._world.start(input), browser: createBrowser }) }
}
