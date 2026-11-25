import type { Code } from '@ai-ax/share';
import type { Op } from '@ai-ax/server-db-share';
export declare const write: {
    'page.add': ({ page }: Op) => Code[];
    'page.del': ({ page }: Op) => Code[];
    'page.name': ({ page, name }: Op) => Code[];
    'col.add': ({ page, col }: Op) => Code[];
    'col.del': (op: Op) => Code[];
    'col.name': (op: Op) => Code[];
    'row.add': ({ page }: Op) => Code[];
    'row.del': (op: Op) => Code[];
    cell: (op: Op) => Code[];
    style: (op: Op) => Code[];
    meta: ({ key, value }: Op) => Code[];
    import: ({ page, names, rows }: Op) => Code[];
};
