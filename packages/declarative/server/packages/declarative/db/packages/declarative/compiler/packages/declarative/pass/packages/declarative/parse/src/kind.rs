use ai_ax_server_db_compiler_pass_parse_share::{Json, each, name_of, names_of};

#[derive(Clone, Copy)]
pub(crate) enum Kind {
        Word,
        Name,
        Text,
        Flag,
        Count(f64, f64),
        Names,
        Cols,
        Ids(f64),
        Words,
        Pair,
        Cells,
        Traits,
        Titles,
        Rows,
        Marks,
        Looks,
        Side,
        List,
        Map,
}

fn _is_text(value: &Json) -> bool {
        matches!(value, Json::Null | Json::Text(_))
}

fn _is_mark(value: &Json) -> bool {
        matches!(value.list(), [Json::Num(_), Json::Num(_), Json::Text(_), Json::Text(_)])
}

fn _is_look(value: &Json) -> bool {
        matches!(value.list(), [Json::Num(_), Json::Num(_), .., Json::Text(_), Json::Text(_)] if [4, 6].contains(&value.list().len()))
}

fn _is_all(value: &Json, is_one: fn(&Json) -> bool) -> bool {
        matches!(value, Json::List(items) if items.iter().all(is_one))
}

fn _is_count(value: &Json, [least, most]: [f64; 2]) -> bool {
        value.num().is_some_and(|it| it >= least && it <= most && f64::from(it as u32) == it)
}

pub(crate) fn is_kind(kind: Kind, value: &Json) -> bool {
        match kind {
                Kind::Word => value.text().is_some_and(|it| !it.trim().is_empty()),
                Kind::Name => name_of(value).is_some(),
                Kind::Text => _is_text(value),
                Kind::Flag => matches!(value, Json::Bool(_)),
                Kind::Count(least, most) => _is_count(value, [least, most]),
                Kind::Ids(most) => {
                        matches!(value, Json::Num(_) | Json::List(_))
                                && each(value).iter().all(|it| _is_count(it, [1.0, most]))
                }
                Kind::Names => names_of(value).is_some(),
                Kind::Cols => name_of(value).is_some() || names_of(value).is_some(),
                Kind::Words => _is_all(value, |it| it.text().is_some()),
                Kind::Pair => value.list().len() == 2 && !value.str("0").is_empty() && _is_text(value.part("1")),
                Kind::Cells => matches!(value, Json::Map(items) if items.iter().all(|it| _is_text(&it.1))),
                Kind::Traits => {
                        let is_trait = |it: &Json| _is_text(it) || matches!(it, Json::Bool(_));
                        matches!(value, Json::Map(items) if items.iter().all(|it| is_trait(&it.1)))
                }
                Kind::Titles => matches!(value, Json::Map(items) if items.iter().all(|it| name_of(&it.1).is_some())),
                Kind::Rows => _is_all(value, |it| _is_all(it, _is_text)),
                Kind::Marks => _is_all(value, _is_mark),
                Kind::Looks => _is_all(value, _is_look),
                Kind::Side => {
                        matches!(value, Json::Map(_))
                                && _is_text(value.part("text"))
                                && (*value.part("marks") == Json::Null || _is_all(value.part("marks"), _is_mark))
                }
                Kind::List => matches!(value, Json::List(_)),
                Kind::Map => matches!(value, Json::Map(_)),
        }
}
