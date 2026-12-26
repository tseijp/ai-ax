use crate::kind::Kind::{self, Any, Names, Path, Script, Text, Turns, Url, Whole};
use crate::kind::{is_fit, wanted};
use ai_ax_server_ai_share::{Json, MAX_TOKENS, MAX_TURNS, MODEL, TIMEOUT};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

#[derive(Clone, Copy)]
enum Rest {
        Must,
        Word(&'static str),
        Count(u32),
        Empty,
}

use Rest::{Count, Empty, Must, Word};

type Row = (&'static str, Kind, Rest);

pub(crate) struct Sample {
        pub(crate) name: &'static str,
        pub(crate) inputs: Vec<&'static str>,
        pub(crate) op: Json,
}

const _FORMS: [(&str, &[Row]); 2] = [
        (
                "chat",
                &[
                        ("prompt", Text, Must),
                        ("url", Url, Must),
                        ("name", Text, Word("aiax")),
                        ("path", Path, Word("")),
                        ("system", Any, Word("")),
                        ("model", Text, Word(MODEL)),
                        ("messages", Turns, Empty),
                        ("maxTokens", Whole, Count(MAX_TOKENS)),
                        ("maxTurns", Whole, Count(MAX_TURNS)),
                ],
        ),
        (
                "exec",
                &[
                        ("path", Script, Must),
                        ("service", Text, Must),
                        ("allow", Names, Empty),
                        ("timeout", Whole, Count(TIMEOUT)),
                ],
        ),
];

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
                if !is_fit(*kind, &value) {
                        return Err(format!("invalid {}.{key}: {}", form.0, wanted(*kind)));
                }
                out.push(((*key).into(), value));
        }
        Ok(Json::Map(out))
}

pub(crate) fn types() -> Vec<Json> {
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

pub(crate) fn samples() -> Vec<Sample> {
        let one = |(name, rows): &(&'static str, &[Row])| {
                let given = rows.iter().map(|it| (it.0.into(), _given(it)));
                let op = [("type".into(), (*name).into())].into_iter().chain(given).collect();
                Sample { name, inputs: rows.iter().map(|it| it.0).collect(), op: Json::Map(op) }
        };
        _FORMS.iter().map(one).collect()
}
