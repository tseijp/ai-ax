export interface PageEntry {
        id: string
        name: string
        pos: number
        parent?: string
        home?: boolean
        muted?: boolean
        hidden?: boolean
        trashed?: boolean
        open?: boolean
        at?: number
}
export interface SectionEntry {
        id: string
        pos: number
        kind: 'grid' | 'text' | 'image' | 'embed' | 'block' | 'widget' | 'divider' | 'toc'
        style: string
        bg?: string
        text?: string
        src?: string
        caption?: string
        url?: string
        code?: string
        variant?: string
        widget?: string
        cols?: number
        collapsible?: boolean
        align?: string
        href?: string
        width?: number
        height?: number
}
export interface ElementEntry extends Omit<SectionEntry, 'kind'> {
        kind: 'image' | 'text' | 'group' | 'carousel' | 'button' | 'social' | 'spacer' | 'table' | 'chart' | 'field'
        col?: number
        span?: number
        start?: number
        closed?: boolean
        images?: string[]
        shown?: number
        alt?: string
        btn?: 'fill' | 'outline' | 'text'
        scale?: '大' | '中' | '小'
        shape?: 'none' | 'circle' | 'square'
        tone?: 'brand' | 'black' | 'white' | 'gray'
        [key: string]: any
}
export interface SlideState {
        page: string
        active: string
        selected: string
        zoom: string
        range: { start: number; end: number } | null
        menu: string
        formatMenu: string
        colors: { name: string; value: string }[]
        swatch: string
        theme: string
        font: string
        cols: number
        pick: string
        order: string
}
export interface SlideActions {
        create_page(input?: { name?: string; parent?: string }): Promise<PageEntry>
        rename_page(input: { id: string; name: string }): Promise<string>
        remove_page(input: { id: string }): Promise<string>
        copy_page(input: { id: string }): Promise<PageEntry>
        move_page(input: { id: string; parent?: string; before?: string }): Promise<string>
        set_page(input: { id: string }): Promise<string>
        set_active(input: { id: string }): Promise<string>
        set_select(input: { id: string }): Promise<string>
        set_zoom(input: { id: string }): Promise<string>
        set_cols(input: { cols: number }): Promise<string>
        pick_page(input: { id: string }): Promise<string>
        set_order(input: { order: string }): Promise<string>
        open_menu(input: { id: string }): Promise<string>
        open_format_menu(input: { id: string }): Promise<string>
        set_style(input: { id?: string; style: string }): Promise<string>
        set_section_image(input: { id?: string; src: string }): Promise<string>
        upload_section_image(input?: { id?: string }): Promise<string>
        copy_section(input?: { id?: string }): Promise<any>
        remove_section(input?: { id?: string }): Promise<string>
        move_section(input: { id: string; before?: string }): Promise<string>
        toggle_collapsible(input?: { id?: string }): Promise<string>
        copy_element(input?: { id?: string }): Promise<any>
        remove_element(input?: { id?: string }): Promise<string>
        move_element(input: { id?: string; container?: string; before?: string }): Promise<string>
        wrap_element(input: { id?: string; target: string; side: 'top' | 'bottom' }): Promise<string>
        eject_element(input?: { id?: string; before?: string }): Promise<string>
        place_element(input: any): Promise<string>
        set_size(input: { id?: string; width?: number; height?: number }): Promise<string>
        set_text(input: { id?: string; text: string }): Promise<string>
        set_format(input: { id?: string; prop: string; value?: string | number }): Promise<string>
        set_range(input: { id?: string; start?: number; end?: number }): Promise<string>
        insert_link(input: { id?: string; url: string; text?: string }): Promise<string>
        insert_text(input: { id?: string; text: string }): Promise<string>
        add_color(input: { name?: string; value: string }): Promise<string>
        set_element_image(input: { id?: string; src: string }): Promise<string>
        upload_element_image(input?: { id?: string }): Promise<string>
        add_text(input?: { text?: string; id?: string }): Promise<any>
        add_image(input: { src: string; caption?: string; id?: string }): Promise<any>
        add_block(input: { variant: string; id?: string }): Promise<any>
        add_group(input?: { id?: string }): Promise<any>
        add_toc(input?: { id?: string }): Promise<any>
        add_carousel(input: { srcs: string[]; id?: string }): Promise<any>
        upload_carousel(input?: object): Promise<string>
        set_carousel(input: { id?: string; shown: number }): Promise<string>
        move_carousel_image(input: { id?: string; dir: 'left' | 'right' }): Promise<string>
        set_carousel_image(input: { id?: string; src: string }): Promise<string>
        replace_carousel_image(input?: object): Promise<string>
        add_carousel_image(input: { id?: string; src: string }): Promise<string>
        upload_carousel_image(input?: object): Promise<string>
        remove_carousel_image(input?: { id?: string }): Promise<string>
        add_button(input?: { text?: string; id?: string }): Promise<any>
        set_button(input: { id?: string; btn: 'fill' | 'outline' | 'text' }): Promise<string>
        add_social(input?: { url?: string; id?: string }): Promise<any>
        set_social(input: { id?: string; scale?: string; shape?: string; tone?: string }): Promise<string>
        add_divider(input?: { id?: string }): Promise<any>
        add_spacer(input?: { id?: string }): Promise<any>
        add_embed(input: { url?: string; code?: string; id?: string }): Promise<any>
        add_widget(input: { widget: string; id?: string }): Promise<any>
        add_item(input: { item: any; id?: string }): Promise<any>
        set_item(input: { id?: string; patch: any }): Promise<string>
        set_alt(input: { id?: string; alt: string }): Promise<string>
        add_caption(input?: { id?: string }): Promise<string>
        toggle_open(input?: { id?: string }): Promise<string>
        set_swatch(input: { color: string }): Promise<string>
        set_theme(input: { id: string }): Promise<string>
        set_font(input: { font: string }): Promise<string>
}
