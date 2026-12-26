use crate::mark::cleared;
use crate::view::View;
use ai_ax_client_share_patch::{Json, state, toggled};
use alloc::borrow::ToOwned;
use alloc::vec::Vec;

pub(crate) fn filter(event: &Json, view: &View) -> Vec<Json> {
        let (chip, value) = (event.str("chip"), event.part("value"));
        let filters = view.facts.part("filters");
        let next = if filters.get(chip) == Some(value) { "".into() } else { value.clone() };
        let filters = filters.clone().with(chip.to_owned(), next);
        [view.closed(), cleared(view), [state(Json::map([("filters", filters)]), false)].into()].concat()
}

fn _sorted(held: &str, by: &str) -> Json {
        let next = match (held, by) {
                ("name", "name") => "-name",
                ("-name", "name") | ("date", "date") => "",
                _ => by,
        };
        Json::word(next)
}

pub(crate) fn set(event: &Json, view: &View) -> Json {
        let is_shut = |key: &str| view.facts.part(key) == &Json::Bool(false);
        let patch = match event.str("type") {
                "bar" => ("bar", is_shut("bar").into()),
                "band" => ("band", is_shut("band").into()),
                "fold" => ("expand", toggled(view.facts.part("expand"), event.part("id"))),
                "display" => ("display", event.part("value").clone()),
                "sort" => ("sort", _sorted(view.facts.str("sort"), event.str("by"))),
                _ => ("query", event.part("text").clone()),
        };
        state(Json::map([patch]), false)
}
