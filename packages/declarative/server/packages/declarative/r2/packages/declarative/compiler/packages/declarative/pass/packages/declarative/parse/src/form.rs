use crate::field::Field::{
        self, Body, Dir, File, Flag, Fresh, Glob, Mime, Name, Path, Raw, Size, Stack, Text, Word, Words,
};
use ai_ax_server_r2_share::{Json, MAX_HITS, MAX_READ, MAX_SCAN, MAX_WRITE};
use alloc::format;
use alloc::vec::Vec;

type Row = (&'static str, &'static str, Field);

pub struct Sample {
        pub name: &'static str,
        pub inputs: Vec<&'static str>,
        pub op: Json,
}

const fn _own(key: &'static str, field: Field) -> Row {
        (key, key, field)
}

const _ID: Row = _own("id", Path);

const _NAME: Row = _own("name", Name);

const _INTO: Row = _own("into", Stack);

const _FRESH: Row = _own("isFresh", Fresh);

const _GROUP: Row = _own("group", Text);

const _FILE: Row = _own("path", File);

const _GIVEN: Row = ("given", "path", Text);

const _MIME: Row = ("mime", "path", Mime);

const _PATTERN: Row = _own("pattern", Text);

const _HITS: Row = _own("hits", Size(MAX_HITS));

const _MADE: [Row; 5] =
        [_own("kind", Word), _own("parent", Dir), _own("blank", Name), _own("sites", Words), _own("seed", Text)];

const _FORMS: [(&str, &[Row]); 18] = [
        ("sync", &[_own("quota", Raw)]),
        ("mirror", &[_own("path", Dir)]),
        ("create", &[_MADE[0], _NAME, _MADE[1], _MADE[2], _MADE[3], _MADE[4], _GROUP, _INTO, _FRESH]),
        ("move", &[_ID, _own("dir", Dir), _INTO, _FRESH]),
        ("rename", &[_ID, _NAME, _INTO, _FRESH]),
        ("remove", &[_ID, _INTO, _FRESH]),
        ("restore", &[_ID, _INTO, _FRESH]),
        ("relocate", &[_ID, _own("to", Path), _INTO, _FRESH]),
        ("turn", &[_ID, _own("from", Word), _INTO, _FRESH]),
        ("empty", &[]),
        ("pin", &[_ID, _INTO, _FRESH]),
        ("undo", &[]),
        ("redo", &[]),
        ("read", &[_FILE, _GIVEN, _own("raw", Flag), _own("max", Size(MAX_READ))]),
        (
                "write",
                &[
                        _FILE,
                        _GIVEN,
                        _MIME,
                        _own("content", Body),
                        _own("etag", Text),
                        _own("max", Size(MAX_WRITE)),
                        _INTO,
                        _FRESH,
                ],
        ),
        ("edit", &[_FILE, _GIVEN, _MIME, _own("old_string", Text), _own("new_string", Text), _INTO, _FRESH]),
        ("glob", &[_PATTERN, ("source", "pattern", Glob), _HITS]),
        ("grep", &[_PATTERN, ("source", "glob", Glob), _HITS, _own("budget", Size(MAX_SCAN))]),
];

pub(crate) fn form(kind: &str) -> Option<&'static [Row]> {
        _FORMS.iter().find(|it| it.0 == kind).map(|it| it.1)
}

pub fn types() -> Vec<Json> {
        _FORMS.iter().map(|it| it.0.into()).collect()
}

fn _given((_, from, field): &Row) -> Json {
        match field {
                Word => "page".into(),
                Words => [Json::from("page")].into(),
                Size(_) => Json::Null,
                _ => format!("${from}").into(),
        }
}

pub fn samples() -> Vec<Sample> {
        let one = |(name, rows): &(&'static str, &[Row])| {
                let given = rows.iter().map(|it| (it.1.into(), _given(it)));
                let op = [("type".into(), (*name).into())].into_iter().chain(given).collect();
                Sample { name, inputs: rows.iter().map(|it| it.1).collect(), op: Json::Map(op) }
        };
        _FORMS.iter().map(one).collect()
}
