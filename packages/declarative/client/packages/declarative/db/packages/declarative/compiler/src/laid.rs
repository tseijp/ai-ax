use ai_ax_client_share::{Json, said};
use alloc::string::String;
use alloc::vec::Vec;
use alloc::{format, vec};

pub(crate) fn spot(row: &Json, col: &Json) -> String {
        format!("{}/{}", said(row), said(col))
}

fn _wide(facts: &Json, at: usize, col: &Json) -> f64 {
        let drag = facts.part("drag").list();
        if drag.first().and_then(Json::num) == Some(at as f64) {
                return drag.get(1).and_then(Json::num).unwrap_or(0.0);
        }
        let is_width = |it: &&Json| it.str("name") == "width" && it.part("col") == col.part("0");
        let held = _open(facts, "style").rfind(is_width).map(|it| it.part("value")).filter(|it| **it != Json::Null);
        let width = held.unwrap_or(col.part("1"));
        width.num().or_else(|| said(width).parse().ok()).unwrap_or(0.0)
}

fn _open<'a>(facts: &'a Json, kind: &'a str) -> impl DoubleEndedIterator<Item = &'a Json> {
        let page = facts.part("page");
        facts.part("open").list().iter().filter(move |it| it.str("type") == kind && it.part("page") == page)
}

pub(crate) fn laid(facts: &Json) -> Json {
        let cols = facts.part("cols").list();
        let mut lefts = vec![Json::Num(0.0)];
        let mut held: Vec<(String, Json)> = Vec::new();
        let mut left = 0.0;
        for (at, col) in cols.iter().enumerate() {
                left += _wide(facts, at, col);
                lefts.push(left.into());
        }
        for it in _open(facts, "cell") {
                let key = spot(it.part("row"), it.part("col"));
                held.retain(|had| had.0 != key);
                held.push((key, Json::map([("text", it.part("text").clone()), ("marks", it.part("marks").clone())])));
        }
        let held = held.into_iter().map(|it| (it.0.into(), it.1)).collect();
        Json::map([("lefts", lefts.into()), ("held", Json::Map(held))])
}
