export interface Route {
    room?: string;
    host?: string;
    party?: string;
    synced?: () => void;
}
export declare const client: <T extends object>(ai: T, route?: Route) => T;
export declare const hydrate: <T extends object>(ai: T, entries: Record<string, any>) => T;
export declare const leave: (ai: object) => undefined;
