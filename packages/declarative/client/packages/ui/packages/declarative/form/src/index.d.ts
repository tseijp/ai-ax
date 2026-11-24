import { compile } from '@ai-ax/client-ui-form-compiler';
import { execute } from '@ai-ax/client-ui-form-executer';
import type { Event } from '@ai-ax/client-ui-form-share';
export declare const form: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Form } from '@ai-ax/client-ui-form-executer';
