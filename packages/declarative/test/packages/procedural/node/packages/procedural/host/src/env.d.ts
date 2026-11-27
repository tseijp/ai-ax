export interface Remote {
    fetch: (request: Request) => any;
    destroy?: () => any;
}
export interface Kit {
    bucket: any;
    remote: (name: string) => Remote;
}
export declare const envOf: (kit: Kit) => any;
