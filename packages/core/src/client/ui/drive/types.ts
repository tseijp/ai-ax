export interface Entry {
        id: string
        name: string
        kind: string
        owner: string
        date: string
        iso: string
        size: string
        bytes: number
        parent: string
        pinned?: boolean
        trashed?: boolean
}
export interface Storage {
        used: number
        total: number
        text: string
}
export interface Route {
        mode: string
        folder: string
        file: string
}
export interface DriveState {
        mode: string
        folder: string
        file: string
        bar: boolean
        band: boolean
        expand: string[]
        shellMenu: string
        storage: Storage
        display: string
        filters: Record<string, string>
        query: string
        picked: string
}
export interface DriveActions {
        sync_files(input?: object): Promise<string>
        move_file(input: { id: string; dir: string }): Promise<string>
        remove_file(input: { id: string }): Promise<string>
        restore_file(input: { id: string }): Promise<string>
        rename_file(input: { id: string; name: string }): Promise<string>
        empty_trash(input?: object): Promise<string>
        open_entry(input: { id: string }): Promise<string>
        create_file(input: { kind: string; name?: string; parent?: string }): Promise<Entry>
        new_file(input?: { name?: string; parent?: string; then?: string; input?: object }): Promise<string>
        upload_file(input?: { parent?: string }): Promise<string>
        upload_folder(input?: { parent?: string }): Promise<{ folder: string; count: number } | string>
        download_file(input: { id: string }): Promise<string>
        open_url(input: { url: string }): Promise<string>
        send_chat(input: { prompt: string }): Promise<string>
        toggle_pin(input: { id: string }): Promise<string>
        set_mode(input: { mode: string }): Promise<string>
        open_folder(input: { path: string }): Promise<string>
        select_file(input: { id: string }): Promise<string>
        set_display(input: { display: string }): Promise<string>
        filter_files(input: { chip: string; value: string }): Promise<string>
        search_files(input: { query: string }): Promise<string>
        toggle_tree(input: { path: string }): Promise<string>
        toggle_bar(input?: object): Promise<string>
        toggle_band(input?: object): Promise<string>
        set_shell_menu(input: { id: string }): Promise<string>
        undo(input?: object): Promise<string>
        redo(input?: object): Promise<string>
}
