import { compile } from '@ai-ax/client-ui-excel-compiler';
import { execute } from '@ai-ax/client-ui-excel-executer';
import type { Event } from '@ai-ax/client-ui-excel-share';
export declare const excel: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Excel } from '@ai-ax/client-ui-excel-executer';
