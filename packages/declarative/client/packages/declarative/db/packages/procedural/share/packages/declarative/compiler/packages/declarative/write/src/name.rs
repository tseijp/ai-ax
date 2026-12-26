use ai_ax_client_db_share_compiler_share::{Json, said};
use alloc::borrow::ToOwned;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _LONG: usize = 48;

const _WORD: &str = "constructor";

const _TAKEN: [&str; 3] = ["rowid", "oid", "_rowid_"];

fn _is_blank(it: char) -> bool {
        it.is_whitespace() && it != '\u{85}' || it == '\u{feff}'
}

pub(crate) fn to_name(value: &Json) -> String {
        let plain: String = said(value).chars().filter(|it| !matches!(it, '\0'..='\u{1f}' | '\u{7f}')).collect();
        let units: Vec<u16> =
                plain.trim_start_matches('_').trim_matches(_is_blank).encode_utf16().take(_LONG).collect();
        let name = String::from_utf16_lossy(&units).trim_end_matches('\u{fffd}').to_owned();
        let low = name.to_lowercase();
        if low.starts_with("sqlite_") || _TAKEN.contains(&&*low) {
                return String::new();
        }
        if name == _WORD { "Constructor".to_owned() } else { name }
}

fn _is_in(name: &str, names: &[Json]) -> bool {
        let low = name.to_lowercase();
        names.iter().any(|it| it.text().is_some_and(|it| it.to_lowercase() == low))
}

pub(crate) fn to_next(base: &Json, names: &[Json]) -> Json {
        let made = |at: usize| format!("{} {at}", said(base));
        let mut at = names.len() + 1;
        while _is_in(&made(at), names) {
                at += 1;
        }
        made(at).into()
}

pub(crate) fn to_more(base: &Json, names: &mut Vec<Json>, count: usize) -> Vec<Json> {
        let from = names.len();
        while names.len() < from + count {
                names.push(to_next(base, names));
        }
        names.split_off(from)
}

pub(crate) fn to_unique(name: String, names: &[Json]) -> Json {
        let mut at = 2;
        if !_is_in(&name, names) {
                return name.into();
        }
        while _is_in(&format!("{name} ({at})"), names) {
                at += 1;
        }
        format!("{name} ({at})").into()
}

pub(crate) fn to_names(names: &[Json]) -> Vec<Json> {
        let mut out: Vec<Json> = Vec::new();
        for it in names {
                let name = to_name(it);
                let name = if name.is_empty() { format!("列 {}", out.len() + 1) } else { name };
                out.push(to_unique(name, &out));
        }
        out
}
