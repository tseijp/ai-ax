import type { Devices } from '@ai-ax/server-ai-share';
export declare const createSandbox: () => {
    isBound: (source: string, service: string) => boolean;
    spawn({ path, allow }: {
        path: string;
        allow: string[];
    }, source: string, timeout: number, { loader, host }: Devices): Promise<any>;
};
