import type { Code } from '@ai-ax/share';
import type { Local, Route } from '@ai-ax/client-ui-drive-share';
export type Snap = Record<string, any>;
export declare const toggled: (list: string[] | undefined, id: string) => string[];
export declare const put: (snap: Snap, next: Partial<Local>) => Code;
export declare const named: (name: string | undefined, input: any, reply?: [string, string] | null) => Code[];
export declare const closed: (snap: Snap) => Code[];
export declare const goto: (snap: Snap, { mode, folder, file }: Partial<Route>, reply?: [string, string] | null) => Code[];
