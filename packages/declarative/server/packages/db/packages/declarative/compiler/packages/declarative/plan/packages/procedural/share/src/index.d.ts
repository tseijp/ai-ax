import { SQL } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import type { Code } from '@ai-ax/share';
export declare const db: import("drizzle-orm/sqlite-proxy").SqliteRemoteDatabase<Record<string, never>>;
export declare const style: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "_style";
    schema: undefined;
    columns: {
        page: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "page";
            tableName: "_style";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        row: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "row";
            tableName: "_style";
            dataType: "number";
            columnType: "SQLiteInteger";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        col: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "col";
            tableName: "_style";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        name: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "name";
            tableName: "_style";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        value: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "value";
            tableName: "_style";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
    };
    dialect: 'sqlite';
}>;
export declare const mark: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "_mark";
    schema: undefined;
    columns: {
        page: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "page";
            tableName: "_mark";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        row: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "row";
            tableName: "_mark";
            dataType: "number";
            columnType: "SQLiteInteger";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        col: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "col";
            tableName: "_mark";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        start: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "start";
            tableName: "_mark";
            dataType: "number";
            columnType: "SQLiteInteger";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        name: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "name";
            tableName: "_mark";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        stop: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "stop";
            tableName: "_mark";
            dataType: "number";
            columnType: "SQLiteInteger";
            data: number;
            driverParam: number;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: undefined;
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {}>;
        value: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "value";
            tableName: "_mark";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
    };
    dialect: 'sqlite';
}>;
export declare const meta: import("drizzle-orm/sqlite-core").SQLiteTableWithColumns<{
    name: "_meta";
    schema: undefined;
    columns: {
        key: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "key";
            tableName: "_meta";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
        value: import("drizzle-orm/sqlite-core").SQLiteColumn<{
            name: "value";
            tableName: "_meta";
            dataType: "string";
            columnType: "SQLiteText";
            data: string;
            driverParam: string;
            notNull: true;
            hasDefault: false;
            isPrimaryKey: false;
            isAutoincrement: false;
            hasRuntimeDefault: false;
            enumValues: [string, ...string[]];
            baseColumn: never;
            identity: undefined;
            generated: undefined;
        }, {}, {
            length: number | undefined;
        }>;
    };
    dialect: 'sqlite';
}>;
export declare const V: any;
export declare const $: (name: string) => any;
export declare const id: (key: string) => import("drizzle-orm").Name;
export declare const query: (built: any) => [text: string, params: any[]];
export declare const run: (built: any, names?: Record<string, any>) => Code;
export declare const view: (name: any, built: any, tags: any[][], names?: Record<string, any>, head?: any[] | null) => Code;
export declare const fill: (key: any[], built: any, names?: Record<string, any>) => Code;
export declare const note: (key: any[], built: any, names?: Record<string, any>) => Code;
export declare const create: (table: SQLiteTable) => SQL<unknown>;
export declare const NAMES: SQL<unknown>;
export declare const HAS_ROW: SQL<unknown>;
export declare const HAS_COL: SQL<unknown>;
export declare const PAGE: {
    page: any;
};
export declare const CELL: {
    page: any;
    col: any;
};
export declare const BEGIN: Code;
export declare const COMMIT: Code;
export declare const REFRESH: Code;
export declare const FORGET: Code;
export declare const unless: (name: string) => import("@ai-ax/share").Item, when: (cond: any[], name: string) => import("@ai-ax/share").Item, jump: (name: string) => import("@ai-ax/share").Item;
