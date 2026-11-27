import type { Part, Store } from './types.ts';
export declare const r2Store: (bucket: any, prefix: string) => Store;
export declare const memStore: (seed?: Record<number, Part>) => Store & {
    dump(): Record<number, Part>;
};
export declare const r2Assets: (bucket: any, prefix: string) => {
    put(bytes: Uint8Array, type: string): Promise<string>;
    head: (id: string) => any;
    get: (id: string, range?: {
        offset: number;
        length: number;
    }) => any;
    wipe(): Promise<any>;
};
