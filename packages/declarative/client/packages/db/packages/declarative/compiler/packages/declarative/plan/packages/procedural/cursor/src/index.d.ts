import type { Snap } from '@ai-ax/client-db-share';
export declare const toTarget: (snap: Snap, sel?: Snap['sel']) => {
    slot: number;
    index: number;
    row: number;
    col: string;
} | null;
export declare const labelOf: (snap: Snap, col: string) => string;
export declare const toText: (snap: Snap) => string;
export declare const toMarks: (snap: Snap) => any[][];
export declare const toMoved: (snap: Snap, dx: number, dy: number) => [slot: number, index: number] | null;
export declare const toLeft: (snap: Snap, index: number) => number;
export declare const toEdge: (snap: Snap) => number;
export declare const toToggled: (marks: any[][], start: number, stop: number) => any[][];
export declare const toLine: (snap: Snap, slot: number) => string;
export declare const toGrid: (text: string) => string[][];
