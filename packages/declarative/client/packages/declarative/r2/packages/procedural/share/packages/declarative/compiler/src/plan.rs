use crate::file::file;
use crate::mark::{cleared, mark};
use crate::nav::nav;
use crate::set::{filter, set};
use crate::view::{LIMIT, View, alert, local};
use ai_ax_client_share_patch::{Json, emit, is_text, state};
use alloc::vec::Vec;

const _WAITS: [&str; 19] = [
        "route", "back", "mode", "folder", "pick", "select", "open", "entered", "opened", "drop", "create", "rename",
        "uploaded", "undo", "redo", "enter", "remove", "restore", "pin",
];

pub(crate) const READS: [(&str, &[&str]); 48] = [
        ("route", &["drive", "file"]),
        ("routed", &["drive"]),
        ("seen", &["drive"]),
        ("wake", &["drive", "file", "files/{id}"]),
        ("woken", &["drive", "file", "folder", "files/*"]),
        ("back", &["drive", "file", "menu"]),
        ("mode", &["drive", "menu"]),
        ("folder", &["drive", "menu", "expand"]),
        ("pick", &["drive", "file", "menu", "files/{id}"]),
        ("select", &["drive", "file", "menu", "files/{id}"]),
        ("enter", &["drive", "file", "files/{id}"]),
        ("open", &["drive", "file", "files/{id}"]),
        ("entered", &["drive", "file"]),
        ("opened", &["drive", "file"]),
        ("moved", &["drive", "file", "folder", "files/*"]),
        ("drop", &["drive", "file", "files/*"]),
        ("remove", &["drive", "picked", "mode"]),
        ("restore", &["drive"]),
        ("pin", &["drive", "pins"]),
        ("create", &["drive", "menu"]),
        ("rename", &["drive", "file", "menu", "files/*"]),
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
        ("sort", &["drive", "sort"]),
        ("filter", &["drive", "menu", "filters"]),
        ("search", &["drive"]),
        ("drawer", &["drive"]),
        ("menu", &["drive", "menu"]),
        ("close", &["drive", "menu"]),
        ("check", &["drive"]),
        ("checkAll", &["drive"]),
        ("step", &["drive", "picked"]),
        ("sending", &["drive"]),
        ("key", &["drive", "file", "menu", "mode", "picked", "files/{id}"]),
        ("click", &["drive", "file", "menu", "expand", "files/{id}"]),
        ("dblclick", &["drive", "file", "files/{id}"]),
        ("context", &["drive", "menu"]),
];

fn _boot(event: &Json) -> Vec<Json> {
        let given = |key: &str, rest: Json| event.get(key).cloned().unwrap_or(rest);
        let calls = [("calls", given("calls", Json::map([]))), ("self", given("self", "".into()))];
        let texts = ["refuse", "lost", "gone"].map(|it| (it, given(it, "".into())));
        let flags = [("isReady", true.into()), ("isWaiting", false.into())];
        let patch = calls
                .into_iter()
                .chain([("limit", given("limit", LIMIT.into()))])
                .chain(texts)
                .chain(flags)
                .map(|it| (it.0.into(), it.1))
                .collect();
        let emits = ["mount", "route", "replay"].map(|it| emit(it, Json::Null));
        [local(Json::Map(patch))].into_iter().chain(emits).collect()
}

fn _menu(event: &Json, view: &View) -> Vec<Json> {
        let (id, x) = (event.part("id"), event.get("x"));
        let is_same = x.is_none() && view.facts.part("menu") == id;
        let point = x.map_or(Json::Null, |x| [x.clone(), event.part("y").clone()].into());
        let menu = if is_same { "".into() } else { id.clone() };
        [state(Json::map([("menu", menu)]), false), state(Json::map([("point", point)]), true)].into()
}

fn _shut(event: &Json, view: &View) -> Vec<Json> {
        let is_open = is_text(view.facts.part("menu")) || view.local.part("isDrawer").is_true();
        let rest = if event.part("isKey").is_true() && !is_open { cleared(view) } else { Vec::new() };
        [view.closed(), rest].concat()
}

fn _failed(event: &Json, view: &View) -> Vec<Json> {
        let (error, result) = (event.part("error"), event.part("result"));
        let is_gone = result.str("text") == "not found" && is_text(view.local.part("gone"));
        let text = if is_gone { view.gone(result.part("id")) } else { error.clone() };
        if text.is_true() { alert(&text) } else { Vec::new() }
}

pub(crate) fn plan(event: &Json, view: &View) -> Vec<Json> {
        let kind = event.str("type");
        if !view.local.part("isReady").is_true() && _WAITS.contains(&kind) {
                return [local(Json::map([("isWaiting", true.into())])), emit("hold", event.clone())].into();
        }
        let is_inside = event.part("isKey").is_true() && is_text(view.facts.part("file"));
        match kind {
                kind if is_inside && kind != "close" => Vec::new(),
                "boot" => _boot(event),
                "failed" => _failed(event, view),
                "moved" if event.part("error").is_true() => _failed(event, view),
                "search" => [cleared(view), [set(event, view)].into()].concat(),
                "bar" | "band" | "fold" | "display" | "sort" => [set(event, view)].into(),
                "sending" => [local(Json::map([("sending", event.part("part").clone())]))].into(),
                "filter" => filter(event, view),
                "drawer" => [local(Json::map([("isDrawer", event.part("isOpen").is_true().into())]))].into(),
                "menu" => _menu(event, view),
                "close" => _shut(event, view),
                "check" | "checkAll" | "step" => mark(event, view),
                _ if READS.iter().take(15).any(|it| it.0 == kind) => nav(event, view),
                _ if READS.iter().any(|it| it.0 == kind) => file(event, view),
                _ => Vec::new(),
        }
}
