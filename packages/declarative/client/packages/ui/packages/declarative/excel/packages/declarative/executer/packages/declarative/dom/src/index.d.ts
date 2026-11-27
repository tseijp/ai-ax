type Props = Record<string, any>;
declare const _Filter: ({ col, value, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Sort: ({ col, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Shown: ({ col, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Clear: ({ name, children, ...rest }: Props) => import("react").JSX.Element;
declare const _Value: ({ kind, value, asset, ...rest }: Props) => import("react").JSX.Element | null;
export declare const Excel: {
    Filter: typeof _Filter;
    Sort: typeof _Sort;
    Shown: typeof _Shown;
    Clear: typeof _Clear;
    Value: typeof _Value;
};
export {};
