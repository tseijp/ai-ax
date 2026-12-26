use ai_ax_server_r2_share::{FOLDER, ext_of};

const _KINDS: [(&str, &str); 11] = [
        ("image", " png jpg jpeg gif webp svg avif heic bmp "),
        ("video", " mp4 webm mov mkv avi m4v "),
        ("audio", " mp3 wav ogg m4a aac flac "),
        ("pdf", " pdf "),
        ("sheet", " csv tsv xls xlsx numbers "),
        ("code", " html js mjs ts tsx jsx json css yaml yml xml py sh "),
        ("text", " txt md log "),
        ("archive", " zip gz tar 7z rar "),
        ("doc", " doc docx rtf pages odt "),
        ("slide", " ppt pptx key odp "),
        ("font", " woff woff2 ttf otf "),
];

const _FILE: &str = "file";

fn _is_plain(kind: &str) -> bool {
        kind.is_empty() || kind == FOLDER || kind == _FILE || _KINDS.iter().any(|it| it.0 == kind)
}

pub(crate) fn kind_of<'a>(path: &str, given: &'a str) -> &'a str {
        if !_is_plain(given) {
                return given;
        }
        if path.ends_with('/') {
                return FOLDER;
        }
        let ext = [" ", &ext_of(path), " "].concat();
        _KINDS.iter().find(|it| it.1.contains(&ext)).map_or(_FILE, |it| it.0)
}

pub fn is_text(path: &str) -> bool {
        ["sheet", "code", "text", _FILE].contains(&kind_of(path, "")) || ext_of(path) == "svg"
}
