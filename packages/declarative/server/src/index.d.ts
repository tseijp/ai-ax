import { YServer } from 'y-partyserver';
export declare class Server extends YServer {
    static options: {
        hibernate: boolean;
    };
    static callbackOptions: {
        debounceWait: number;
        debounceMaxWait: number;
    };
    env: any;
    ctx: any;
    ai: any;
    node: any;
    queue: Promise<any>;
    devices(): Record<string, (payload: any, node: any) => any>;
    wire(): any;
    line(job: () => Promise<any>): Promise<any>;
    call(name: string, input?: any): Promise<any>;
    inner(name: string, input?: any): Promise<any>;
    trust(): Promise<string>;
    execute(bytes: Uint8Array): Promise<any>;
    flush(): Promise<any>;
    onStart(): Promise<void>;
    onSave(): Promise<void>;
    onClose(connection: any, code: number, reason: string, wasClean: boolean): Promise<void>;
    onRequest(request: Request): Promise<Response>;
}
export { FILES, MAX_PATH, createDrive, memFiles, normalize, r2Files } from '@ai-ax/server-drive';
export type { Body, Entry, Files, Meta, Obj, Stat } from '@ai-ax/server-drive';
export { configure } from '@ai-ax/share';
