import type * as Y from 'yjs';
import type { Entry, Obj, Op } from '@ai-ax/server-ui-drive-share';
export declare const createTree: (doc: Y.Doc, quota: number) => {
    find: (id: string) => Entry | null;
    free: (name: string, dir: string) => string;
    missing: (id: string) => string[];
    under: (id: string) => Entry[];
    set: (key: string, value: any) => undefined;
    shift(from: string, to: string): number;
    purge(id: string): number;
    pin(id: string): boolean;
    push: (stack: string, op: Op, depth: number) => undefined;
    pop(stack: string): Op | null;
    mirror(found: Obj | Obj[] | null, isFull: boolean): number | Entry | null;
    usage(found: Obj[]): any;
};
