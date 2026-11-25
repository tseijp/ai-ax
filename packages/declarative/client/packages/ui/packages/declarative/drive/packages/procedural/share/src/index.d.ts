export declare const AREA = "drive";
export declare const KEY = "drive";
export declare const FILES = "files/";
export declare const PAGES: string[];
export declare const LIMIT = 104857600;
export interface Event {
    type: string;
    [key: string]: any;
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
export interface Node extends Entry {
    depth: number;
    isFolder: boolean;
    isOpen: boolean;
    isActive: boolean;
    isPinned: boolean;
    isChecked: boolean;
    size: string;
    date: string;
    type: string;
}
export interface Route {
    mode: string;
    folder: string;
    file: string;
}
export interface Local {
    calls: Record<string, string>;
    self: string;
    limit: number;
    refuse: string;
    isDrawer: boolean;
    checked: string[];
    last: Route;
}
export declare const EMPTY: Local;
export declare const localOf: (snap: Record<string, any>) => Local;
export declare const routeOf: (snap: Record<string, any>) => Route;
export declare const isDrive: (mode: string) => boolean;
export declare const isFolder: (entry: {
    kind: string;
}) => boolean;
export declare const entriesOf: (snap: Record<string, any>) => Entry[];
export declare const encodePath: (path: string) => string;
export declare const storageUrl: (path: string) => string;
