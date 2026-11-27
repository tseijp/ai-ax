import type { Code } from './types.ts';
declare const _join: (parts: Uint8Array[]) => Uint8Array<ArrayBuffer>;
export declare const ins: (op: number, p4?: any, p1?: number, p2?: number, p3?: number, p5?: number) => Code;
export declare const encode: (codes: Code[]) => Uint8Array;
export declare const decode: (bytes: Uint8Array) => Code[];
export declare const bind: (bytes: Uint8Array, vars: Record<string, any>) => Uint8Array;
export declare const explain: (bytes: Uint8Array, names: string[]) => any[][];
export declare const concat: typeof _join;
export {};
