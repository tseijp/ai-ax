export declare const formsOf: ({ statements, inputs }: any) => {
    name: string;
    state: string;
    words: never[];
    fields: {
        [k: string]: string;
    };
}[];
export declare const kept: (found: Record<string, any>, job: (device: any) => Promise<any>) => Promise<{
    [k: string]: any;
}>;
