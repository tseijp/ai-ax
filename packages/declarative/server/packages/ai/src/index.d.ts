import { compile } from '@ai-ax/server-ai-compiler';
import type { Devices, Op } from '@ai-ax/server-ai-share';
export declare const createAi: () => {
    types: string[];
    compile: typeof compile;
    explain: (bytes: Uint8Array) => any[][];
    execute: (bytes: Uint8Array, devices: Devices) => Promise<any>;
    trace: () => any[][];
    run: (op: Op, devices: Devices) => Promise<any>;
    stream(op: Op, devices: Devices): Response;
};
export { BETAS, CLAUDE_URL, MAX_TOKENS, MAX_TURNS, MODEL, OPS, PRAGMA, TIMEOUT } from '@ai-ax/server-ai-share';
export type { Devices, Op } from '@ai-ax/server-ai-share';
