import type { Code } from '@ai-ax/share';
import type { Event, State } from '@ai-ax/client-db-share';
export declare const IDLE: {
    sel: null;
    edit: null;
};
export declare const state: (patch: Partial<State>) => Code;
export declare const send: (op: Event, key?: string | null) => Code;
