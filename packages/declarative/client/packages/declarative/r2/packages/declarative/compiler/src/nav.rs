use crate::view::{View, alert, is_drive, is_folder, local, reply, shown};
use ai_ax_client_share::{Json, emit, kept, state, toggled};
use alloc::vec::Vec;

fn _to(key: &'static str, value: &Json) -> Json {
        Json::map([(key, value.clone())])
}

fn _routed(view: &View) -> Vec<Json> {
        [emit("watch", Json::Null)].into_iter().chain(view.named("sync", Json::map([]), Json::Null)).collect()
}

fn _route(event: &Json, view: &View) -> Vec<Json> {
        let is_boot = event.part("isBoot").is_true();
        let rows = view.goto(event, if is_boot { reply("routed") } else { Json::Null });
        if rows.is_empty() && is_boot { _routed(view) } else { rows }
}

fn _seen(event: &Json) -> Vec<Json> {
        let is_folder = event.part("file").text() == Some("") && is_drive(event.part("mode"));
        let last = kept(event, &["mode", "folder", "file"]);
        is_folder.then(|| local(Json::map([("last", last)]))).into_iter().collect()
}

fn _pick(id: &Json, view: &View) -> Vec<Json> {
        let Some(found) = view.entry(id) else { return Vec::new() };
        let to = if view.is_own(found) { _to("file", id) } else { _to("folder", found.part("parent")) };
        [view.closed(), view.goto(&to, Json::Null)].concat()
}

fn _select(id: &Json, view: &View) -> Vec<Json> {
        let found = view.entry(id).filter(|it| !it.part("trashed").is_true() && view.is_own(it));
        if found.is_some() && view.local.part("calls").part("file").is_true() {
                return [view.closed(), view.goto(&_to("file", id), Json::Null)].concat();
        }
        let mode = view.facts.part("mode");
        let is_shown = mode.is_true() && is_drive(mode);
        is_shown.then(|| state(_to("picked", id), false)).into_iter().collect()
}

fn _open(id: &Json, view: &View) -> Vec<Json> {
        let Some(found) = view.entry(id).filter(|it| !it.part("trashed").is_true()) else { return Vec::new() };
        if is_folder(found) { view.goto(&_to("folder", id), Json::Null) } else { shown(found) }
}

fn _made(event: &Json, view: &View) -> Vec<Json> {
        let result = event.part("result");
        if event.part("error").is_true() {
                return alert(event.part("error"));
        }
        if !result.part("id").is_true() {
                return Vec::new();
        }
        if event.str("type") == "entered" {
                return view.goto(&_to("folder", result.part("id")), Json::Null);
        }
        if view.is_own(result) { view.goto(&_to("file", result.part("id")), Json::Null) } else { shown(result) }
}

fn _folder(event: &Json, view: &View) -> Vec<Json> {
        let id = event.part("id");
        let expand = || state(_to("expand", &toggled(view.facts.part("expand"), id)), false);
        let fold = event.part("isFold").is_true().then(expand);
        [view.closed(), view.named("folder", _to("path", id), Json::Null), fold.into_iter().collect()].concat()
}

pub(crate) fn nav(event: &Json, view: &View) -> Vec<Json> {
        let id = event.part("id");
        match event.str("type") {
                "route" => _route(event, view),
                "routed" => _routed(view),
                "seen" => _seen(event),
                "back" => [view.closed(), view.goto(view.local.part("last"), Json::Null)].concat(),
                "mode" => [view.closed(), view.named("mode", kept(event, &["mode"]), Json::Null)].concat(),
                "folder" => _folder(event, view),
                "pick" => _pick(id, view),
                "select" => _select(id, view),
                "open" => _open(id, view),
                _ => _made(event, view),
        }
}
