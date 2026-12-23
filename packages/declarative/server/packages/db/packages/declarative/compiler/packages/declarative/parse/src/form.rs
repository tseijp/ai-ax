use crate::cell::FAR;
use crate::field::{name_of, names_of};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;

#[derive(Clone, Copy)]
pub(crate) enum Kind {
        Word,
        Name,
        Text,
        Flag,
        Count(f64, f64),
        Names,
        Words,
        Pair,
        Cells,
        Rows,
        Marks,
        List,
        Map,
}

pub(crate) type Field = (&'static str, Kind, bool);

const _WHO: Field = ("id", Kind::Text, false);
const _ID: Field = ("id", Kind::Word, true);
const _PAGE: Field = ("page", Kind::Name, true);
const _NAME: Field = ("name", Kind::Name, true);
const _COL: Field = ("col", Kind::Name, true);
const _ROW: Field = ("row", Kind::Count(1.0, FAR), true);
const _NOW: Field = ("now", Kind::Text, false);
const _VALUE: Field = ("value", Kind::Text, false);
const _SQL: Field = ("text", Kind::Word, true);
const _NAMES: Field = ("names", Kind::Names, true);
const _ROWS: Field = ("rows", Kind::Rows, true);

const _WINDOW: [Field; 14] = [
        _ID,
        _PAGE,
        ("size", Kind::Count(1.0, 200.0), true),
        ("first", Kind::Count(0.0, 200.0), false),
        ("cols", Kind::Words, false),
        ("top", Kind::Count(0.0, FAR), false),
        ("skip", Kind::Count(0.0, FAR), false),
        ("by", Kind::Text, false),
        ("num", Kind::Flag, false),
        ("desc", Kind::Flag, false),
        ("search", Kind::Text, false),
        ("scan", Kind::Words, false),
        ("below", Kind::Pair, false),
        ("equal", Kind::Pair, false),
];

pub(crate) const FORMS: [(&str, &[Field]); 28] = [
        ("open", &[]),
        ("save", &[("light", Kind::Flag, false)]),
        ("verify", &[]),
        ("publish", &[]),
        ("window", &_WINDOW),
        ("leave", &[_ID]),
        ("page.add", &[_PAGE, ("names", Kind::Names, false)]),
        ("page.del", &[_PAGE]),
        ("page.name", &[_PAGE, _NAME]),
        ("page.copy", &[_PAGE, _NAME]),
        ("col.add", &[_PAGE, _COL, ("before", Kind::Text, false)]),
        ("col.del", &[_PAGE, _COL]),
        ("col.name", &[_PAGE, _COL, _NAME]),
        ("col.clear", &[_PAGE, _COL]),
        ("row.add", &[_WHO, _PAGE, ("at", Kind::Count(0.0, FAR), false), ("cells", Kind::Cells, false), _NOW]),
        ("row.del", &[_WHO, _PAGE, _ROW]),
        ("row.clear", &[_WHO, _PAGE, _ROW]),
        ("cell", &[_WHO, _PAGE, _ROW, _COL, ("text", Kind::Text, false), ("marks", Kind::Marks, false), _NOW]),
        ("style", &[_WHO, _PAGE, ("row", Kind::Count(0.0, FAR), true), _COL, ("name", Kind::Word, true), _VALUE]),
        ("meta", &[("key", Kind::Text, false), _VALUE, ("patch", Kind::Cells, false), ("under", Kind::Text, false)]),
        ("import", &[_WHO, _PAGE, _NAMES, _ROWS, ("grow", Kind::Flag, false), _NOW]),
        ("absorb", &[_PAGE, _NAMES, _ROWS]),
        ("undo", &[_ID]),
        ("redo", &[_ID]),
        ("sql", &[_SQL]),
        ("exec", &[_SQL]),
        ("query", &[_SQL, ("params", Kind::List, false), ("names", Kind::Map, false)]),
        ("apply", &[("steps", Kind::List, true)]),
];

fn _is_text(value: &Json) -> bool {
        matches!(value, Json::Null | Json::Text(_))
}

fn _is_mark(value: &Json) -> bool {
        matches!(value.list(), [Json::Num(_), Json::Num(_), Json::Text(_), Json::Text(_)])
}

fn _is_all(value: &Json, is_one: fn(&Json) -> bool) -> bool {
        matches!(value, Json::List(items) if items.iter().all(is_one))
}

fn _is_kind(kind: Kind, value: &Json) -> bool {
        match kind {
                Kind::Word => value.text().is_some_and(|it| !it.trim().is_empty()),
                Kind::Name => name_of(value).is_some(),
                Kind::Text => _is_text(value),
                Kind::Flag => matches!(value, Json::Bool(_)),
                Kind::Count(least, most) => {
                        value.num().is_some_and(|it| it >= least && it <= most && f64::from(it as u32) == it)
                }
                Kind::Names => names_of(value).is_some(),
                Kind::Words => _is_all(value, |it| it.text().is_some()),
                Kind::Pair => value.list().len() == 2 && value.str("0") != "" && _is_text(value.part("1")),
                Kind::Cells => matches!(value, Json::Map(items) if items.iter().all(|it| _is_text(&it.1))),
                Kind::Rows => _is_all(value, |it| _is_all(it, _is_text)),
                Kind::Marks => _is_all(value, _is_mark),
                Kind::List => matches!(value, Json::List(_)),
                Kind::Map => matches!(value, Json::Map(_)),
        }
}

pub fn check(op: &Json) -> Result<(), String> {
        let kind = op.str("type");
        let form = FORMS.iter().find(|it| it.0 == kind).ok_or_else(|| format!("unknown op: {kind}"))?;
        let is_bad = |it: &&Field| match op.part(it.0) {
                Json::Null => it.2,
                value => !_is_kind(it.1, value),
        };
        form.1.iter().find(is_bad).map_or(Ok(()), |it| Err(format!("invalid {kind}.{}", it.0)))
}
