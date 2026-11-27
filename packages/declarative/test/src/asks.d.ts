export interface Input {
    cap: number;
    send: (request: any[]) => any;
    within: (scope: string, job: () => any) => any;
    drop: (scope: string) => void;
    parked: () => Promise<string>;
}
export declare const createAsks: ({ cap, send, within, drop, parked }: Input) => Record<string, (...args: any[]) => any>;
