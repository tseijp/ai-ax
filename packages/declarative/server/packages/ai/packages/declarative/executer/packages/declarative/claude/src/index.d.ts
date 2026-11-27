import type { Devices } from '@ai-ax/server-ai-share';
export declare const createClaude: () => {
    post(body: any, turns: number, devices: Devices): Promise<any>;
};
