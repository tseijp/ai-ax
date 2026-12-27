use alloc::string::String;
use alloc::vec::Vec;

pub const TRASH: &str = ".trash";

pub const HIDDEN: &str = ".ax";

pub const PAST: &str = ".ax/.past";

pub const MAX_PATH: usize = 512;

pub const MAX_READ: u32 = 1_048_576;

pub const MAX_WRITE: u32 = 5_242_880;

pub const MAX_HITS: u32 = 200;

pub const MAX_SCAN: u32 = 4_194_304;

pub fn normalize(path: &str) -> String {
        let parts: Vec<&str> = path.split('/').filter(|it| !it.is_empty() && *it != ".").collect();
        let is_bad = parts.contains(&"..") || parts.first() == Some(&HIDDEN) || path.contains(char::is_control);
        let made = parts.join("/");
        if is_bad || made.encode_utf16().count() > MAX_PATH { String::new() } else { made }
}

pub fn parent_of(id: &str) -> &str {
        id.rsplit_once('/').map_or("", |it| it.0)
}

pub fn base_of(id: &str) -> &str {
        id.rsplit_once('/').map_or(id, |it| it.1)
}

pub fn ext_of(path: &str) -> String {
        base_of(path).rsplit_once('.').map_or("", |it| it.1).to_ascii_lowercase()
}
