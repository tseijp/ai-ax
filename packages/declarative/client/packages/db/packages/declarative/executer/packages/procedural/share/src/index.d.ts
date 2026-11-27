import type { Snap } from '@ai-ax/client-db-share';
export declare const letterOf: (index: number) => string;
export declare const spansOf: (text: string, marks?: any[][]) => {
    from: any;
    text: string;
    names: any[];
}[];
export declare const boxOf: (snap: Snap, slot: number, index: number) => {
    position: 'absolute';
    left: number;
    top: number;
    width: number;
    height: number;
};
export declare const labelBox: (left: number, top: number, width: number) => {
    position: 'absolute';
    left: number;
    top: number;
    width: number;
    height: number;
};
export declare const colAt: (snap: Snap, square: number) => number;
