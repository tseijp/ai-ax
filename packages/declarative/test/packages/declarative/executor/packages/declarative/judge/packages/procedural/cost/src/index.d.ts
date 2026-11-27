import type { Cost, Listing } from '@ai-ax/test-share';
export interface Bill {
    kind: string;
    tally: any;
    list: Listing | null;
}
export declare const costOf: (bills: Bill[], cost: Cost) => Record<string, number>;
