import type { Code } from '@ai-ax/share';
import type { Op, Stat } from '@ai-ax/server-db-share';
export declare const sync: {
    open: () => Code[];
    save: ({ light }: Op, stat: Stat) => Code[];
    window: ({ id: who, page, top, size }: Op) => Code[];
    sql: ({ text }: Op) => Code[];
    exec: ({ text }: Op) => Code[];
    leave: ({ id: who }: Op) => Code[];
    undo: ({ id: who }: Op) => Code[];
    redo: ({ id: who }: Op) => Code[];
};
