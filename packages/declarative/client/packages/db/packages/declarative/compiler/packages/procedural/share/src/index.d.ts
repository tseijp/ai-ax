import type { Code } from '@ai-ax/share';
import type { Event, Snap, State } from '@ai-ax/client-db-share';
export declare const IDLE: {
    sel: null;
    edit: null;
    menu: null;
};
export declare const state: (patch: Partial<State>) => Code;
export declare const send: (op: Event, key?: string | null, value?: any) => Code;
export declare const clip: (text: string) => Code;
export declare const wantOf: (snap: Snap) => Event | null;
