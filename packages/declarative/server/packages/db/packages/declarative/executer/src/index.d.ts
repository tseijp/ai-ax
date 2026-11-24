import type { Input, Stat } from '@ai-ax/server-db-share';
export declare const createExecuter: ({ wasm, store, doc }: Input) => {
    run: (bytes: Uint8Array) => Promise<any>;
    stat: () => Stat;
    echo: () => import("@ai-ax/server-db-share").Op[];
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
};
