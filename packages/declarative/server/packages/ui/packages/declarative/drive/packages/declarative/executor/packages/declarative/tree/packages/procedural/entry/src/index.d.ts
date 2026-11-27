import type { Entry, Obj } from '@ai-ax/server-ui-drive-share';
export declare const idOf: ({ path }: Obj) => string;
export declare const entryOf: (found: Obj, extra?: number) => Entry;
export declare const entriesOf: (objects: Obj[]) => {
    own: Entry[];
    implied: Entry[];
};
export declare const totalOf: (objects: Obj[]) => number;
