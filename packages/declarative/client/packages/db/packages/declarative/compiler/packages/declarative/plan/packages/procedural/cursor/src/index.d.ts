import type { Snap } from '@ai-ax/client-db-share';
export declare const toTarget: (snap: Snap) => {
    slot: number;
    index: number;
    row: number;
    col: string;
} | null;
export declare const toText: (snap: Snap) => string;
export declare const toMarks: (snap: Snap) => any[][];
export declare const toMoved: (snap: Snap, dx: number, dy: number) => [slot: number, index: number] | null;
export declare const toToggled: (marks: any[][], start: number, stop: number) => any[][];
