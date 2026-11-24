import type { Code } from '@ai-ax/share';
import type { Op } from '@ai-ax/server-db-share';
export declare const table: {
    'page.add': ({ page }: Op) => Code[];
    'page.del': ({ page }: Op) => Code[];
    'page.name': ({ page, name }: Op) => Code[];
    'col.add': ({ page, col }: Op) => Code[];
    'col.del': (op: Op) => Code[];
    'col.name': (op: Op) => Code[];
};
