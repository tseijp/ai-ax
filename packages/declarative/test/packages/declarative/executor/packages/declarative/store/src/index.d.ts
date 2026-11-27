type Device = Record<string, (args: any[]) => any>;
export declare const createStore: () => {
    codes: Device;
    serve([verb, store, id, ...args]: any[], now: number): Promise<any>;
    cut: (id: string) => undefined;
    parked: () => Promise<void>;
    held: () => string;
    names: () => string[];
    listed: (store: string) => import("@ai-ax/test-share").Listing;
    sums: (store: string) => Record<string, string>;
    fresh(): import("@ai-ax/test-share").Tally;
    totals: (stores: string[]) => import("@ai-ax/test-share").Tally;
};
export {};
