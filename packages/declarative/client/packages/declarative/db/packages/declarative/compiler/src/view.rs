use crate::roll::{clamp, commit, fit, freed, moved, scroll, slide};
use crate::row::{asked, fresh, one, rested, send, shut, state, told};
use crate::shift::shifted;
use crate::snap::Snap;
use crate::want::want_of;
use ai_ax_client_share::{Json, kept, print, said};
use alloc::vec::Vec;

const _WIDE: f64 = 12.0;

fn _boot(snap: &Snap) -> Vec<Json> {
        let wanted = want_of(snap);
        let key: Json = print(&wanted).into();
        let [want, got] = ["want", "got"].map(|it| snap.facts.part(it));
        if wanted == Json::Null {
                return snap.facts.part("pages").list().first().map(|it| fresh(it.clone())).into_iter().collect();
        }
        if *want == key && !(got == want && snap.facts.str("shown").is_empty()) {
                return Vec::new();
        }
        let next = state([("want", key.clone()), ("got", "".into()), ("asked", wanted.part("cols").clone())]);
        [next, told(wanted, "got", key)].into()
}

fn _edit(event: &Json, snap: &Snap) -> Vec<Json> {
        let text = event.get("text").filter(|it| **it != Json::Null);
        let marks = if text.is_some() { [].into() } else { snap.marks() };
        let text = text.cloned().unwrap_or_else(|| snap.said());
        let edit = [("text", text), ("marks", marks), ("start", 0.0.into()), ("stop", 0.0.into())];
        let made = || state([("menu", Json::Null), ("edit", Json::map(edit))]);
        snap.target().map(|_| made()).into_iter().collect()
}

fn _type(event: &Json, snap: &Snap) -> Vec<Json> {
        let edit = snap.facts.part("edit");
        let moved = || shifted(edit.part("marks").list(), &said(edit.part("text")), event.str("text")).into();
        let marks = event.get("marks").filter(|it| **it != Json::Null).cloned().unwrap_or_else(moved);
        let next = kept(event, &["text", "start", "stop"]).with("marks", marks);
        edit.is_true().then(|| state([("edit", next)])).into_iter().collect()
}

fn _looked(look: Json) -> Vec<Json> {
        one(rested([("look", look), ("top", 1.0.into()), ("skip", 0.0.into())]))
}

fn _look(event: &Json, snap: &Snap) -> Vec<Json> {
        let (look, Json::Map(items)) = (snap.facts.part("look"), event) else { return Vec::new() };
        let patch = items.iter().filter(|it| it.0 != "type");
        let next = patch.fold(look.clone(), |next, it| next.with(it.0.clone(), it.1.clone()));
        if next == *look { Vec::new() } else { _looked(next) }
}

fn _sort(event: &Json, snap: &Snap) -> Vec<Json> {
        let Some(by) = snap.col(snap.spot().1) else { return Vec::new() };
        let look = snap.facts.part("look").clone().with("by", by.clone());
        _looked(look.with("desc", event.part("desc").is_true()))
}

fn _menu(event: &Json, snap: &Snap) -> Vec<Json> {
        let [slot, index] = ["slot", "index"].map(|it| event.part(it).num().unwrap_or(-2.0));
        let sel = if slot >= -1.0 && index >= 0.0 { [slot.into(), index.into()].into() } else { snap.facts.part("sel").clone() };
        let menu = kept(event, &["kind", "slot", "index", "x", "y"]);
        [snap.committed(), one(state([("menu", menu), ("edit", Json::Null), ("sel", sel)]))].concat()
}

pub(crate) fn view(event: &Json, snap: &Snap) -> Option<Vec<Json>> {
        let part = |key: &str| event.part(key).clone();
        let mine = |kind: &'static str| one(send(kind, [("id", snap.facts.part("id").clone())]));
        Some(match event.str("type") {
                "boot" => _boot(snap),
                "sync" => one(state([("want", "".into())])),
                "page" => [snap.committed(), one(fresh(part("page")))].concat(),
                "pick" => {
                        let sel = ("sel", [part("slot"), part("index")].into());
                        let next = state([sel, ("edit", Json::Null), ("menu", Json::Null), ("note", "".into())]);
                        [snap.committed(), one(next)].concat()
                }
                "leave" => freed(snap, snap.sel().map(|_| Json::map([]))),
                "edit" => _edit(event, snap),
                "type" => _type(event, snap),
                "commit" => commit(event, snap),
                "cancel" => one(state([("edit", Json::Null)])),
                "move" => moved(event, snap),
                "scroll" => scroll(event, snap),
                "slide" => slide(event, snap),
                "fit" => fit(event, snap),
                "look" => _look(event, snap),
                "sort" => _sort(event, snap),
                "menu" => _menu(event, snap),
                "close" => snap.facts.part("menu").is_true().then(shut).into_iter().collect(),
                "drag" => {
                        let width = clamp(event.part("width"), 1.0, _WIDE);
                        one(state([("drag", [part("index"), width.into()].into())]))
                }
                "meta" => one(told(asked(event, "meta", &["key", "value"]), "", Json::Null)),
                "undo" => mine("undo"),
                "redo" => mine("redo"),
                "save" => one(send("save", [])),
                "open" => {
                        let cleared = ["want", "got"].map(|it| (it, "".into()));
                        [send("open", []), state(cleared), fresh("".into())].into()
                }
                "sql" => one(told(asked(event, "sql", &["text"]), "result", Json::Null)),
                "exec" => one(told(asked(event, "exec", &["text"]), "result", Json::Null)),
                _ => return None,
        })
}
