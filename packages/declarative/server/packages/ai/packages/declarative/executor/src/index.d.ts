import type { Devices } from '@ai-ax/server-ai-share';
export declare const createExecutor: () => {
    run(bytes: Uint8Array, devices: Devices): Promise<any>;
    trace: () => any[][];
};
