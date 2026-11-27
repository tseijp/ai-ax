import type { Store } from '@ai-ax/server-db-share';
export declare const createPager: (store: Store) => {
    vfs: any;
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
};
