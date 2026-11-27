import type { Store } from '@ai-ax/server-db-share';
export declare const createSqlite: (wasm: WebAssembly.Module, store: Store) => {
    pull(): Promise<void>;
    mend(): Promise<number>;
    push(): Promise<void>;
    fetch: () => Promise<void>;
    merge(): Promise<void>;
    stat: () => {
        base: number;
        gen: number;
        head: number;
        pages: number;
        dirty: number;
        patch: number;
        next: number;
    };
    all: (text: string, params?: any[]) => Promise<any[][]>;
    open(): Promise<void>;
    read(text: string, limit: number, budget: number, mode: number): Promise<any[][]>;
    settle(): Promise<void>;
};
