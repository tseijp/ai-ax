import type { Code } from './types.ts';
export type Item = Code | {
    label: string;
} | {
    code: Code;
    to: string;
};
export declare const SLOT: any;
export declare const acc: (path?: string) => {
    $acc: string;
};
export declare const reg: (path: string) => {
    $reg: string;
};
export declare const label: (name: string) => Item;
export declare const to: (code: Code, name: string) => Item;
export declare const into: ([op, p1, p2, , p4, p5]: Code, at: number) => Code;
export declare const control: (op: Record<string, number>) => {
    unless: (name: string) => Item;
    when: (cond: any[], name: string) => Item;
    jump: (name: string) => Item;
};
export declare const assemble: (items: Item[]) => Code[];
export declare const isEmpty: (value: any) => boolean;
export declare const resolve: (value: any, regs: any[]) => any;
export declare const holds: ([left, cmp, right]: any[]) => boolean;
export declare const branch: (name: string, p2: number, cond: any, held: any) => number;
export declare const mute: (code: Code) => Code;
export declare const keep: (regs: any[], p3: number, value: any) => void;
