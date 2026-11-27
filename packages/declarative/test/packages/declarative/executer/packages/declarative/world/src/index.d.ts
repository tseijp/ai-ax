type Device = Record<string, (args: any[]) => any>;
export declare const createWorld: () => {
    codes: Device;
    boot(node: string, kind: string): string;
    kill(node: string): string;
    idOf: (node: string) => string;
    read: (key: string) => any;
    now: () => number;
    facts: () => {
        now: number;
        alive: {
            [k: string]: string;
        };
        kinds: {
            [x: string]: string;
        };
        memo: {
            [x: string]: any;
        };
        pools: {
            [x: string]: Record<string, any[]>;
        };
    };
};
export {};
