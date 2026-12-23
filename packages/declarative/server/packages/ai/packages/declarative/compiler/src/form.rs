use ai_ax_server_ai_share::{Json, MAX_TOKENS, MAX_TURNS, MODEL, TIMEOUT};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Clone, Copy)]
enum Kind {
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

#[derive(Clone, Copy)]
enum Rest {
        Must,
        Word(&'static str),
        Count(u32),
        Empty,
}

use Rest::{Count, Empty, Must, Word};

type Row = (&'static str, Kind, Rest);

pub struct Sample {
        pub name: &'static str,
        pub inputs: Vec<&'static str>,
        pub op: Json,
}

const _NAME: usize = 64;

const _FORMS: [(&str, &[Row]); 2] = [
        ("chat", &[
                ("prompt", Text, Must),
                ("url", Url, Must),
                ("name", Text, Word("aiax")),
                ("path", Path, Word("")),
                ("system", Any, Word("")),
                ("model", Text, Word(MODEL)),
                ("messages", Turns, Empty),
                ("maxTokens", Whole, Count(MAX_TOKENS)),
                ("maxTurns", Whole, Count(MAX_TURNS)),
        ]),
        ("exec", &[
                ("path", Script, Must),
                ("service", Text, Must),
                ("allow", Names, Empty),
                ("timeout", Whole, Count(TIMEOUT)),
        ]),
];

fn _is_path(text: &str) -> bool {
        !text.contains("..") && !text.starts_with('/')
}

fn _is_name(it: &Json) -> bool {
        let is_fit = |it: u8| it.is_ascii_alphanumeric() || it == b'_' || it == b'-';
        it.text().is_some_and(|it| (1..=_NAME).contains(&it.len()) && it.bytes().all(is_fit))
}

fn _is_fit(kind: Kind, value: &Json) -> bool {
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

fn _filled(value: &Json, rest: Rest) -> Json {
        let is_blank = *value == Json::Null || value.text() == Some("");
        match rest {
                Word(text) if is_blank => text.into(),
                Count(at) if is_blank => at.into(),
                Empty if is_blank => Vec::new().into(),
                _ => value.clone(),
        }
}

pub(crate) fn parse(op: &Json) -> Result<Json, String> {
        let kind = op.str("type");
        let form = _FORMS.iter().find(|it| it.0 == kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let mut out = Vec::from([("type".into(), form.0.into())]);
        for (key, kind, rest) in form.1 {
                let value = _filled(op.part(key), *rest);
                if !_is_fit(*kind, &value) {
                        return Err(format!("invalid {}.{key}", form.0));
                }
                out.push(((*key).into(), value));
        }
        Ok(Json::Map(out))
}

pub fn types() -> Vec<Json> {
        _FORMS.iter().map(|it| it.0.into()).collect()
}

fn _given((key, kind, _): &Row) -> Json {
        match kind {
                Url => "https://$url".into(),
                Script => "$path.js".into(),
                Turns | Names | Whole => Json::Null,
                _ => format!("${key}").into(),
        }
}

pub fn samples() -> Vec<Sample> {
        let one = |(name, rows): &(&'static str, &[Row])| {
                let given = rows.iter().map(|it| (it.0.into(), _given(it)));
                let op = [("type".into(), (*name).into())].into_iter().chain(given).collect();
                Sample { name, inputs: rows.iter().map(|it| it.0).collect(), op: Json::Map(op) }
        };
        _FORMS.iter().map(one).collect()
}
