import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-excel-compiler'
import { execute } from '@ai-ax/client-ui-excel-executer'
import { AREA } from '@ai-ax/client-ui-excel-share'
import type { Event } from '@ai-ax/client-ui-excel-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const excel = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Excel } from '@ai-ax/client-ui-excel-executer'
