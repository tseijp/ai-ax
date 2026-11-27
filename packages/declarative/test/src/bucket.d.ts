type Serve = (request: any[]) => Promise<any>;
export declare const bucketOf: (serve: Serve, store: string, id: string) => {
    get(key: string, options?: any): Promise<{
        key: any;
        size: any;
        etag: any;
        httpEtag: string;
        version: any;
        uploaded: Date;
        customMetadata: any;
        httpMetadata: any;
        body: ReadableStream<Uint8Array<ArrayBuffer>> | null;
        arrayBuffer: () => Promise<any>;
        text: () => Promise<string>;
        json: () => Promise<any>;
        blob: () => Promise<Blob>;
    } | null>;
    head(key: string): Promise<{
        key: any;
        size: any;
        etag: any;
        httpEtag: string;
        version: any;
        uploaded: Date;
        customMetadata: any;
        httpMetadata: any;
    } | null>;
    put(key: string, value: any, options?: any): Promise<{
        key: any;
        size: any;
        etag: any;
        httpEtag: string;
        version: any;
        uploaded: Date;
        customMetadata: any;
        httpMetadata: any;
    } | null>;
    delete(keys: string | string[]): Promise<void>;
    list(options?: any): Promise<{
        objects: {
            key: any;
            size: any;
            etag: any;
            httpEtag: string;
            version: any;
            uploaded: Date;
            customMetadata: any;
            httpMetadata: any;
        }[];
        truncated: boolean;
        delimitedPrefixes: never[];
    }>;
};
export {};
