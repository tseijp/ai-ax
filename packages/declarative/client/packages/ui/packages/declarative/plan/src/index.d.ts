import { compile } from '@ai-ax/client-ui-plan-compiler';
import { execute } from '@ai-ax/client-ui-plan-executer';
import type { Event } from '@ai-ax/client-ui-plan-share';
export declare const plan: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Plan } from '@ai-ax/client-ui-plan-executer';
