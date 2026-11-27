import type { Cost, Count, Fail } from '@ai-ax/test-share';
type Device = Record<string, (args: any[]) => any>;
export declare const createJudge: () => {
    codes: Device;
    step: (at: number) => undefined;
    close: (cost: Cost) => {
        axes: Record<string, Count>;
        fails: Fail[];
        notes: string[];
        regions: Record<string, number>;
        marks: Record<string, number>;
        cost: Record<string, number>;
    };
};
export {};
