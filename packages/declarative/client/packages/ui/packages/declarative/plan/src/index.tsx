import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-plan-compiler'
import { execute } from '@ai-ax/client-ui-plan-executor'
import { AREA } from '@ai-ax/client-ui-plan-share'
import type { Event } from '@ai-ax/client-ui-plan-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const plan = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Plan } from '@ai-ax/client-ui-plan-executor'
