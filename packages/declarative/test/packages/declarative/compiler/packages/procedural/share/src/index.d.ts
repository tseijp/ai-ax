import type { Step } from '@ai-ax/test-share';
export declare const roll: (seed: number, ...salts: (string | number)[]) => number;
export declare const intOf: (value: number, from: number, to: number) => number;
export declare const pickOf: <T>(value: number, list: T[]) => T;
export declare const print: (steps: Step[], title: string, from: string) => string;
