use ai_ax_server_r2_share::ext_of;
use alloc::format;
use alloc::string::String;

const _MIMES: [(&str, &str); 12] = [
        ("md", "text/markdown"),
        ("html", "text/html"),
        ("htm", "text/html"),
        ("css", "text/css"),
        ("js", "text/javascript"),
        ("mjs", "text/javascript"),
        ("json", "application/json"),
        ("svg", "image/svg+xml"),
        ("csv", "text/csv"),
        ("xml", "application/xml"),
        ("yaml", "text/yaml"),
        ("yml", "text/yaml"),
];

pub(crate) fn mime_of(path: &str) -> String {
        let ext = ext_of(path);
        let mime = _MIMES.iter().find(|it| it.0 == ext).map_or("text/plain", |it| it.1);
        format!("{mime};charset=utf-8")
}
