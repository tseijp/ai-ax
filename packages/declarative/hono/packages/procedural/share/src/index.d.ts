export declare const OPS: string[];
export declare const OP: Record<string, number>;
export declare const AUTH_PATH = "/api/auth/";
export declare const PARTY_PATH = "/parties/";
export declare const SESSION = 0;
export declare const GRANT = 1;
export interface Hook {
    path: string;
    isOpen?: boolean;
    run: (c: any, tools: Tools) => any;
}
export interface Tools {
    sub: string;
    url: string;
    own: (path: string) => Promise<string>;
    mint: (path: string) => Promise<string>;
    call: (path: string, name: string, input: any) => Promise<any>;
}
export interface Config {
    name?: string;
    version?: string;
    binding?: string;
    endpoint?: string;
    salt?: string;
    maxAge?: number;
    providers?: any[];
    hooks?: Hook[];
    adapter?: (env: any) => any;
    secret?: (env: any) => string;
    domain?: (env: any) => string;
    host?: (env: any) => string;
    open?: (c: any) => Promise<boolean> | boolean;
    login?: (c: any) => string;
    own?: (input: {
        env: any;
        sub: string;
        path: string;
    }) => Promise<string> | string;
}
export interface Facts {
    method: string;
    path: string;
    isUpgrade: boolean;
    endpoint: string;
    hooks: [path: string, isOpen: boolean][];
}
