use crate::glob::tokens;
use crate::mime::mime_of;
use ai_ax_server_r2_share::{Json, MAX_PATH, normalize};
use alloc::string::String;

const _WORD: usize = 32;

#[derive(Clone, Copy)]
pub(crate) enum Field {
        Raw,
        Text,
        Body,
        Word,
        Words,
        Name,
        Dir,
        File,
        Path,
        Flag,
        Fresh,
        Stack,
        Size(u32),
        Glob,
        Mime,
}

fn _word(text: &str) -> Option<Json> {
        let is_fit = |it: u8| it.is_ascii_alphanumeric() || it == b'_' || it == b'-';
        ((1..=_WORD).contains(&text.len()) && text.bytes().all(is_fit)).then(|| Json::word(text))
}

fn _name(text: &str) -> Option<Json> {
        let made = text.replace('/', "／");
        let made: String = made.trim_start_matches(|it: char| it == '.' || it.is_whitespace()).trim_end().into();
        let is_bad = made.contains(char::is_control) || made.encode_utf16().count() > MAX_PATH;
        (!is_bad).then(|| made.into())
}

fn _file(path: String) -> Json {
        let is_hidden = path.split('/').any(|it| it.starts_with('.'));
        if is_hidden { "".into() } else { path.into() }
}

fn _size(value: &Json, max: u32) -> Json {
        let is_fit = |it: &f64| *it >= 1.0 && *it <= f64::from(max) && *it % 1.0 == 0.0;
        value.num().filter(is_fit).map_or(max.into(), Json::Num)
}

impl Field {
        pub(crate) fn read(self, value: &Json) -> Option<Json> {
                let text = value.text().unwrap_or("");
                match self {
                        Field::Raw => Some(value.clone()),
                        Field::Text => Some(Json::word(text)),
                        Field::Body => Some(value.text().map_or(Json::Null, Json::word)),
                        Field::Word => _word(text),
                        Field::Words => {
                                Some(if let Json::List(_) = value { value.clone() } else { Json::List([].into()) })
                        }
                        Field::Name => _name(text),
                        Field::Dir => Some(normalize(text).into()),
                        Field::File => Some(_file(normalize(text))),
                        Field::Path => Some(normalize(text)).filter(|it| !it.is_empty()).map(Json::from),
                        Field::Flag => Some((*value == Json::Bool(true)).into()),
                        Field::Fresh => Some((*value != Json::Bool(false)).into()),
                        Field::Stack => Some(if text == "redo" { "redo" } else { "undo" }.into()),
                        Field::Size(max) => Some(_size(value, max)),
                        Field::Glob => Some(tokens(text)),
                        Field::Mime => Some(mime_of(text).into()),
                }
        }
}
