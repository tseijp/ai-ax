import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-slide-compiler'
import { execute } from '@ai-ax/client-ui-slide-executer'
import { AREA } from '@ai-ax/client-ui-slide-share'
import type { Event } from '@ai-ax/client-ui-slide-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const slide = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Slide } from '@ai-ax/client-ui-slide-executer'
