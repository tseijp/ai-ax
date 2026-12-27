use crate::mark::{chosen, cleared};
use crate::view::{View, alert, is_drive, is_folder, local, reply, shown};
use ai_ax_client_share_patch::{Json, emit, is_text, kept, state, toggled};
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

fn _seen(event: &Json, view: &View) -> Vec<Json> {
        let last = is_drive(event.part("mode")).then(|| kept(event, &["mode", "folder", "file"]));
        cleared(view).into_iter().chain(last.map(|it| local(Json::map([("last", it)])))).collect()
}

fn _wake(id: &Json, view: &View) -> Vec<Json> {
        [[view.watched(id)].into(), view.named("sync", Json::map([]), reply("woken"))].concat()
}

fn _woken(event: &Json, view: &View) -> Vec<Json> {
        let (held, folder) = (view.local.part("held"), view.facts.part("folder"));
        let (id, site) = (held.part("0"), held.part("1"));
        let is_open = view.entry(id).is_none() && is_text(id) && view.facts.part("file") == id;
        if event.part("error").is_true() || !is_open {
                let is_lost = is_text(folder)
                        && !is_text(id)
                        && view.entry(folder).is_none()
                        && !event.part("error").is_true();
                return if is_lost { view.goto(&Json::Null, Json::Null) } else { Vec::new() };
        }
        let is_moved = |it: &&Json| site.is_true() && it.part("site") == site && !it.part("trashed").is_true();
        let gone = || [emit("alert", view.gone(id)), emit("leave", Json::Null)].into();
        view.files().find(is_moved).map_or_else(gone, |it| view.goto(&_to("file", it.part("id")), Json::Null))
}

fn _pick(id: &Json, view: &View) -> Vec<Json> {
        let Some(found) = view.entry(id) else { return Vec::new() };
        let to = if view.is_own(found) { _to("file", id) } else { _to("folder", found.part("parent")) };
        [view.closed(), view.goto(&to, Json::Null)].concat()
}

fn _is_own(id: &Json, view: &View) -> bool {
        let found = view.entry(id).filter(|it| !it.part("trashed").is_true() && view.is_own(it));
        found.is_some() && view.local.part("calls").part("file").is_true()
}

fn _select(event: &Json, view: &View) -> Vec<Json> {
        let id = event.part("id");
        let is_more = event.part("meta").is_true() || event.part("shift").is_true();
        let is_own = !is_more && _is_own(id, view);
        let is_tap = event.part("isTouch").is_true() && !is_text(view.facts.part("menu"));
        let is_open = is_own || !is_more && is_tap;
        let opened = if is_open { _enter(id, view) } else { Vec::new() };
        let is_chosen = opened.is_empty() && !is_own;
        [view.closed(), if is_chosen { chosen(event, view) } else { opened }].concat()
}

fn _enter(id: &Json, view: &View) -> Vec<Json> {
        if _is_own(id, view) { view.goto(&_to("file", id), Json::Null) } else { _open(id, view) }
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
                "seen" => _seen(event, view),
                "wake" => _wake(id, view),
                "woken" | "moved" => _woken(event, view),
                "back" => [view.closed(), view.goto(view.local.part("last"), Json::Null)].concat(),
                "mode" => [view.closed(), view.named("mode", kept(event, &["mode"]), Json::Null)].concat(),
                "folder" => _folder(event, view),
                "pick" => _pick(id, view),
                "select" => _select(event, view),
                "enter" if event.part("rows").list().contains(id) => _enter(id, view),
                "enter" => Vec::new(),
                "open" => _open(id, view),
                _ => _made(event, view),
        }
}
