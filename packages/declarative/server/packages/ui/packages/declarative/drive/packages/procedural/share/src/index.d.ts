import type * as Y from 'yjs';
export { memFiles, r2Files } from './adapter.ts';
export declare const OPS: string[];
export declare const OP: Record<string, number>;
export declare const FILES = "files/";
export declare const DEPTH = 20;
export declare const MAX_PATH = 512;
export declare const MAX_READ = 1048576;
export declare const MAX_WRITE = 5242880;
export declare const MAX_HITS = 200;
export declare const MAX_SCAN = 4194304;
export interface Obj {
    path: string;
    size: number;
    date: string;
    kind?: string;
    site?: string;
    etag?: string;
}
export interface Meta {
    kind?: string;
    site?: string;
    type?: string;
}
export interface Body {
    body: any;
    type: string;
    size: number;
    etag: string;
}
export interface Files {
    list(prefix: string): Promise<Obj[]>;
    head(path: string): Promise<Obj | null>;
    get(path: string): Promise<Body | null>;
    put(path: string, body: any, meta: Meta): Promise<Obj>;
    move(from: string, to: string): Promise<number>;
    drop(path: string): Promise<number>;
}
export interface Entry {
    id: string;
    name: string;
    parent: string;
    kind: string;
    bytes: number;
    iso: string;
    site?: string;
    trashed?: boolean;
}
export interface Op {
    type: string;
    [key: string]: any;
}
export interface Input {
    store: Files;
    doc: Y.Doc;
    quota: number;
}
export declare const pathname: (name: string, parent: string) => string;
export declare const parentOf: (id: string) => string;
export declare const basename: (id: string) => string;
export declare const relOf: (id: string) => string;
export declare const ancestors: (id: string) => string[];
export declare const normalize: (path: any) => string;
