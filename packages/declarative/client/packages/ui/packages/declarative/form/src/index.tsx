import { explain } from '@ai-ax/share'
import { OPS, fire, on, snap } from '@ai-ax/client-ui-share'
import { compile, types } from '@ai-ax/client-ui-form-compiler'
import { execute } from '@ai-ax/client-ui-form-executer'
import { AREA } from '@ai-ax/client-ui-form-share'
import type { Event } from '@ai-ax/client-ui-form-share'

on(AREA, (event: Event) => execute(compile(event, snap())))

export const form = {
        types,
        compile,
        execute,
        explain: (bytes: Uint8Array) => explain(bytes, OPS),
        dispatch: (event: Event) => fire(AREA, event),
}

export { Form } from '@ai-ax/client-ui-form-executer'
