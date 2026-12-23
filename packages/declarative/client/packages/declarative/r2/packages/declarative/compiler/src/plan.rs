use crate::file::file;
use crate::nav::nav;
use crate::view::{LIMIT, View, alert, local};
use ai_ax_client_share::{Json, emit, state, toggled};
use alloc::borrow::ToOwned;
use alloc::vec::Vec;

const _WAITS: [&str; 15] = [
        "route", "back", "mode", "folder", "pick", "select", "open", "entered", "opened", "drop", "create", "rename",
        "uploaded", "undo", "redo",
];

pub(crate) const READS: [(&str, &[&str]); 38] = [
        ("route", &["drive", "file"]),
        ("routed", &["drive"]),
        ("seen", &["drive"]),
        ("back", &["drive", "file", "menu"]),
        ("mode", &["drive", "menu"]),
        ("folder", &["drive", "menu", "expand"]),
        ("pick", &["drive", "file", "menu", "files/{id}"]),
        ("select", &["drive", "file", "menu", "mode", "files/{id}"]),
        ("open", &["drive", "file", "files/{id}"]),
        ("entered", &["drive", "file"]),
        ("opened", &["drive", "file"]),
        ("drop", &["drive"]),
        ("create", &["drive", "menu"]),
        ("rename", &["drive", "menu"]),
        ("upload", &["drive", "menu"]),
        ("uploaded", &["drive", "file"]),
        ("download", &["drive", "menu", "files/*"]),
        ("visit", &["drive"]),
        ("alert", &["drive"]),
        ("undo", &["drive"]),
        ("redo", &["drive"]),
        ("boot", &["drive"]),
        ("failed", &["drive"]),
        ("bar", &["drive", "bar"]),
        ("band", &["drive", "band"]),
        ("fold", &["drive", "expand"]),
        ("display", &["drive"]),
        ("filter", &["drive", "menu", "filters"]),
        ("search", &["drive"]),
        ("drawer", &["drive"]),
        ("menu", &["drive", "menu"]),
        ("close", &["drive", "menu"]),
        ("check", &["drive"]),
        ("checkAll", &["drive"]),
        ("key", &["drive", "menu"]),
        ("click", &["drive", "file", "menu", "mode", "expand", "files/{id}"]),
        ("dblclick", &["drive", "file", "files/{id}"]),
        ("context", &["drive", "menu"]),
];

fn _boot(event: &Json) -> Vec<Json> {
        let given = |key: &str, rest: Json| event.get(key).cloned().unwrap_or(rest);
        let calls = [("calls", given("calls", Json::map([]))), ("self", given("self", "".into()))];
        let facts = [("limit", given("limit", LIMIT.into())), ("refuse", given("refuse", "".into()))];
        let flags = [("isReady", true.into()), ("isWaiting", false.into())];
        let patch = calls.into_iter().chain(facts).chain(flags).map(|it| (it.0.into(), it.1)).collect();
        let emits = ["mount", "route", "replay"].map(|it| emit(it, Json::Null));
        [local(Json::Map(patch))].into_iter().chain(emits).collect()
}

fn _filter(event: &Json, view: &View) -> Vec<Json> {
        let (chip, value) = (event.str("chip"), event.part("value"));
        let filters = view.facts.part("filters");
        let next = if filters.get(chip) == Some(value) { "".into() } else { value.clone() };
        let filters = filters.clone().with(chip.to_owned(), next);
        [view.closed(), [state(Json::map([("filters", filters)]), false)].into()].concat()
}

fn _menu(event: &Json, view: &View) -> Vec<Json> {
        let (id, x) = (event.part("id"), event.get("x"));
        let is_same = x.is_none() && view.facts.part("menu") == id;
        let point = x.map_or(Json::Null, |x| [x.clone(), event.part("y").clone()].into());
        let menu = if is_same { "".into() } else { id.clone() };
        [state(Json::map([("menu", menu)]), false), state(Json::map([("point", point)]), true)].into()
}

fn _checked(event: &Json, view: &View) -> Json {
        let (ids, checked) = (event.part("ids"), view.local.part("checked"));
        let is_all = ids.list().iter().all(|it| checked.list().contains(it));
        let next = match event.str("type") {
                "check" => toggled(checked, event.part("id")),
                _ if is_all => [].into(),
                _ => ids.clone(),
        };
        local(Json::map([("checked", next)]))
}

fn _set(event: &Json, view: &View) -> Json {
        let is_shut = |key: &str| view.facts.part(key) == &Json::Bool(false);
        let patch = match event.str("type") {
                "bar" => ("bar", is_shut("bar").into()),
                "band" => ("band", is_shut("band").into()),
                "fold" => ("expand", toggled(view.facts.part("expand"), event.part("id"))),
                "display" => ("display", event.part("value").clone()),
                _ => ("query", event.part("text").clone()),
        };
        state(Json::map([patch]), false)
}

pub(crate) fn plan(event: &Json, view: &View) -> Vec<Json> {
        let kind = event.str("type");
        if !view.local.part("isReady").is_true() && _WAITS.contains(&kind) {
                return [local(Json::map([("isWaiting", true.into())])), emit("hold", event.clone())].into();
        }
        match kind {
                "boot" => _boot(event),
                "failed" => Some(event.part("error")).filter(|it| it.is_true()).map(alert).unwrap_or_default(),
                "bar" | "band" | "fold" | "display" | "search" => [_set(event, view)].into(),
                "filter" => _filter(event, view),
                "drawer" => [local(Json::map([("isDrawer", event.part("isOpen").is_true().into())]))].into(),
                "menu" => _menu(event, view),
                "close" => view.closed(),
                "check" | "checkAll" => [_checked(event, view)].into(),
                _ if READS.iter().take(11).any(|it| it.0 == kind) => nav(event, view),
                _ if READS.iter().any(|it| it.0 == kind) => file(event, view),
                _ => Vec::new(),
        }
}
