import type { Devices } from '@ai-ax/server-ai-share';
export declare const createSandbox: () => {
    spawn({ path, service, allow }: {
        path: string;
        service: string;
        allow: string[];
    }, source: string | null, timeout: number, { loader, host }: Devices): Promise<any>;
};
