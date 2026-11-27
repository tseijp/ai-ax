import { hashOf } from '@ai-ax/test-executor-share';
import type { Cost, Facts, Out } from '@ai-ax/test-share';
export { hashOf };
export declare const createExecutor: () => {
    start(bytes: Uint8Array, at: number): Out;
    resume(answer: any): Out;
    serve: (request: any[]) => Promise<any>;
    parked: () => Promise<string>;
    sums: (store: string) => Record<string, string>;
    now: () => number;
    facts: () => Facts;
    close: (cost: Cost) => {
        axes: Record<string, import("@ai-ax/test-share").Count>;
        fails: import("@ai-ax/test-share").Fail[];
        notes: string[];
        regions: Record<string, number>;
        marks: Record<string, number>;
        cost: Record<string, number>;
        store: any;
    };
};
