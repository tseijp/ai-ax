export declare const createRoute: () => {
    read: () => void;
    watch(): void;
    open: ({ id, kind }: {
        id: string;
        kind: string;
    }) => undefined;
    visit: (url: string) => undefined;
};
