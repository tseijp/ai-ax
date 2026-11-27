import type { Code } from '@ai-ax/share';
export declare const V: any;
export declare const op: (name: string, ...args: any[]) => Code;
export declare const say: (value: any) => Code;
export declare const fail: (...parts: any[]) => Code;
export declare const unless: (name: string) => import("@ai-ax/share").Item, when: (cond: any[], name: string) => import("@ai-ax/share").Item, jump: (name: string) => import("@ai-ax/share").Item;
