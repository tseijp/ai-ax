import type { Pulled, Sheet, Store } from '@ai-ax/server-db-share';
export declare const createStorage: (store: Store) => {
    pull(): Promise<Pulled>;
    chunk(index: number): Promise<Uint8Array<ArrayBuffer>>;
    image(): Promise<Uint8Array<ArrayBuffer>[]>;
    push(commit: number, sheets: Sheet[]): Promise<undefined>;
    merge(commit: number, chunks: Uint8Array[]): Promise<void>;
    stat: () => {
        base: number;
        gen: number;
        head: number;
    };
};
