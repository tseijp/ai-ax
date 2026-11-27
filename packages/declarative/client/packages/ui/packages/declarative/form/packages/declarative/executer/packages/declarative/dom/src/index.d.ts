type Props = Record<string, any>;
declare const _Form: ({ page, names, required, path, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Field: ({ name, kind, ...rest }: Props) => import("react").JSX.Element;
declare const _Done: ({ children, ...rest }: Props) => import("react").JSX.Element | null;
export declare const Form: typeof _Form & {
    Field: typeof _Field;
    Label: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Submit: (props: {
        [x: string]: any;
    }) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Done: typeof _Done;
};
export {};
