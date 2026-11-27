export declare const createWire: () => {
    post(body: object, path?: string): Promise<void | undefined>;
    stop: () => undefined;
};
