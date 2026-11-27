export declare const wait: (ms: number, job: () => any) => number;
export declare const unwait: (timer: any) => void;
export declare const createClock: (now: () => number, baseOf: (scope: string) => string) => {
    scope: () => any;
    within: <T>(name: string, job: () => T) => T;
    fire(name: string): number;
    drop: (name: string) => undefined;
    overdue: () => string[];
    next: (name: string) => number;
    tame(): void;
};
