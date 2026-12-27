use ai_ax_server_ai_share::Json;

#[derive(Clone, Copy)]
pub(crate) enum Kind {
        Text,
        Any,
        Url,
        Path,
        Script,
        Turns,
        Names,
        Whole,
}

use Kind::{Any, Names, Path, Script, Text, Turns, Url, Whole};

const _NAME: usize = 64;

fn _is_path(text: &str) -> bool {
        !text.contains("..") && !text.starts_with('/')
}

fn _is_name(it: &Json) -> bool {
        let is_mark = |it: u8| it.is_ascii_alphanumeric() || it == b'_' || it == b'-';
        it.text().is_some_and(|it| (1..=_NAME).contains(&it.len()) && it.bytes().all(is_mark))
}

pub(crate) fn is_fit(kind: Kind, value: &Json) -> bool {
        match (kind, value) {
                (Text, Json::Text(it)) => !it.is_empty(),
                (Url, Json::Text(it)) => it.starts_with("https://"),
                (Path, Json::Text(it)) => _is_path(it),
                (Script, Json::Text(it)) => _is_path(it) && (it.ends_with(".js") || it.ends_with(".mjs")),
                (Turns, Json::List(items)) => items.iter().all(|it| ["user", "assistant"].contains(&it.str("role"))),
                (Names, Json::List(items)) => items.iter().all(_is_name),
                (Whole, Json::Num(it)) => *it % 1.0 == 0.0,
                (Any, Json::Text(_)) => true,
                _ => false,
        }
}

pub(crate) fn wanted(kind: Kind) -> &'static str {
        match kind {
                Text => "a text that is not empty",
                Url => "a url that starts with https://",
                Path => "a relative path without ..",
                Script => "a relative path that ends with .js or .mjs",
                Turns => "a list of { role: user | assistant, content }",
                Names => "a list of names in a-z 0-9 _ -",
                Whole => "a whole number",
                Any => "a text",
        }
}
