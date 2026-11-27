import { compile } from '@ai-ax/server-db-compiler';
import type { Input, Op } from '@ai-ax/server-db-share';
export declare const listing: () => Record<string, any[][]>;
export declare const createDb: (input: Input) => {
    types: string[];
    prepared: Record<string, Uint8Array<ArrayBufferLike>>;
    compile: typeof compile;
    listing: typeof listing;
    explain: (bytes: Uint8Array) => any[][];
    stat: () => import("@ai-ax/server-db-share").Stat;
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
    execute: (bytes: Uint8Array) => Promise<any>;
    run: (op: Op) => Promise<any>;
};
export { BUDGET, CHUNK, HEAD, LIMIT, OPS, PAGE, ROWS, SWAP, memStore, r2Assets, r2Store } from '@ai-ax/server-db-share';
export type { Input, Op, Part, Stat, Store } from '@ai-ax/server-db-share';
