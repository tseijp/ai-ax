import type { Entry } from '@ai-ax/server-ui-drive-share';
export declare const under: (entries: Entry[], id: string) => Entry[];
export declare const freeId: (entries: Entry[], name: string, dir: string) => string;
export declare const moved: (entry: Entry, from: string, to: string) => Entry;
export declare const missing: (entries: Entry[], id: string) => string[];
export declare const repinned: (pins: string[], from: string, to: string | null) => string[];
