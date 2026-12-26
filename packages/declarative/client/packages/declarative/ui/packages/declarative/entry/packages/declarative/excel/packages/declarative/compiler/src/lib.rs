#![no_std]

extern crate alloc;

mod query;

use ai_ax_client_share_patch::{Json, call, said, state, toggled};
use alloc::vec::Vec;

const _READS: [(&str, &[&str]); 5] = [
        ("filter", &[]),
        ("sort", &["sortCol", "sortDir"]),
        ("shown", &["shown"]),
        ("clear", &[]),
        ("query", &["shown", "filterCol", "filterVal", "sortCol", "sortDir"]),
];

fn _cleared(key: &str) -> Option<Json> {
        let patch = match key {
                "filter" => Json::map([("filterCol", "".into()), ("filterVal", "".into())]),
                "sort" => Json::map([("sortCol", "".into()), ("sortDir", "asc".into())]),
                "shown" => Json::map([("shown", [].into())]),
                _ => return None,
        };
        Some(state(patch, false))
}

fn _filter(event: &Json) -> Option<Json> {
        let col = event.part("col");
        if !col.is_true() {
                return _cleared("filter");
        }
        let value = Some(event.part("value")).filter(|it| **it != Json::Null);
        Some(state(Json::map([("filterCol", col.clone()), ("filterVal", value.map_or("".into(), Json::clone))]), false))
}

fn _sort(event: &Json, facts: &Json) -> Option<Json> {
        let col = event.part("col");
        if !col.is_true() {
                return _cleared("sort");
        }
        let is_down = facts.part("sortCol") == col && facts.str("sortDir") != "desc";
        Some(state(
                Json::map([("sortCol", col.clone()), ("sortDir", if is_down { "desc" } else { "asc" }.into())]),
                false,
        ))
}

fn _compile(event: &Json, facts: &Json) -> Json {
        let made = match event.str("type") {
                "filter" => _filter(event),
                "sort" => _sort(event, facts),
                "shown" => Some(state(Json::map([("shown", toggled(facts.part("shown"), event.part("col")))]), false)),
                "clear" => _cleared(&said(event.part("key"))),
                "query" => {
                        call(event.part("call"), Json::map([("text", query::sql_of(event, facts).into())]), Json::Null)
                }
                _ => None,
        };
        made.into_iter().collect::<Vec<Json>>().into()
}

ai_ax_client_share_patch::area!(_compile, _READS);
