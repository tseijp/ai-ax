import { compile } from '@ai-ax/server-ui-drive-compiler';
import type { Input, Op } from '@ai-ax/server-ui-drive-share';
export declare const listing: () => Record<string, any[][]>;
export declare const createDrive: (input: Input) => {
    types: string[];
    prepared: Record<string, Uint8Array<ArrayBufferLike>>;
    compile: typeof compile;
    listing: typeof listing;
    explain: (bytes: Uint8Array) => any[][];
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
    execute: (bytes: Uint8Array) => Promise<any>;
    run: (op: Op) => Promise<any>;
};
export { FILES, MAX_HITS, MAX_PATH, MAX_READ, MAX_SCAN, MAX_WRITE, OPS, memFiles, normalize, r2Files } from '@ai-ax/server-ui-drive-share';
export type { Body, Entry, Files, Input, Meta, Obj, Op } from '@ai-ax/server-ui-drive-share';
