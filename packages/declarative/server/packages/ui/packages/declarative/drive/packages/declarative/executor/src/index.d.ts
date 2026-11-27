import type { Input } from '@ai-ax/server-ui-drive-share';
export declare const createExecutor: ({ store, doc, quota }: Input) => {
    run(bytes: Uint8Array): Promise<any>;
    debug: (isOn: boolean) => undefined;
    trace: () => any[][];
};
