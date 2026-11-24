type Props = Record<string, any>;
declare const _Page: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Section: ({ id, spans, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Item: ({ id, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Cols: ({ value, children, ...rest }: Props) => import("react").JSX.Element;
export declare const Slide: typeof _Page & {
    Section: typeof _Section;
    Item: typeof _Item;
    Cols: typeof _Cols;
    Toolbar: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
};
export {};
