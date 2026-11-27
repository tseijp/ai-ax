import * as Y from 'yjs';
import type { Op } from '@ai-ax/server-db-share';
export declare const createTree: (doc: Y.Doc) => {
    view(name: string, rows: any[][]): void;
    keep: (name: string, text: string, params: any[], tags: string[], head: any[] | null) => undefined;
    kept: () => [string, string, any[], any[] | null][];
    drop(tag: string): void;
    fill(key: string, value: string): void;
    set(key: string, value: string, origin: string): void;
    undo: (origin: string) => undefined;
    redo: (origin: string) => undefined;
    forget(): void;
    echo: () => Op[];
};
