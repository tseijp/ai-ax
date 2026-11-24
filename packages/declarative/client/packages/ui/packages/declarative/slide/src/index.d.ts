import { compile } from '@ai-ax/client-ui-slide-compiler';
import { execute } from '@ai-ax/client-ui-slide-executer';
import type { Event } from '@ai-ax/client-ui-slide-share';
export declare const slide: {
    types: string[];
    compile: typeof compile;
    execute: typeof execute;
    explain: (bytes: Uint8Array) => any[][];
    dispatch: (event: Event) => any;
};
export { Slide } from '@ai-ax/client-ui-slide-executer';
