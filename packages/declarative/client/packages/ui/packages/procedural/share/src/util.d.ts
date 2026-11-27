type Props = Record<string, any>;
export declare const cx: (...parts: any[]) => string;
export declare const part: (name: string, tag?: string) => (props: Props) => import("react").ReactElement<{
    'data-part': string;
}, string | import("react").JSXElementConstructor<any>>;
export declare const Scope: import("react").Context<Record<string, any>>;
export declare const useScope: () => Record<string, any>;
declare const _Text: ({ children, ...rest }: Props) => import("react").JSX.Element;
declare const _Icon: ({ children, size, color, style, ...rest }: Props) => import("react").JSX.Element;
declare const _Input: ({ children, name, onEnter, ...rest }: Props) => import("react").JSX.Element;
declare const _Popup: ({ id, align, panel, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Drag: ({ id, droppable, onDrop, children, ...rest }: Props) => import("react").JSX.Element;
export declare const Util: {
    Text: typeof _Text;
    Icon: typeof _Icon;
    Input: typeof _Input;
    Popup: typeof _Popup;
    Drag: typeof _Drag;
    Drop: typeof _Drag;
    Abs: (props: Props) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Fixed: (props: Props) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Select: (props: Props) => import("react").ReactElement<{
        'data-part': string;
    }, string | import("react").JSXElementConstructor<any>>;
    Null: () => null;
};
export {};
