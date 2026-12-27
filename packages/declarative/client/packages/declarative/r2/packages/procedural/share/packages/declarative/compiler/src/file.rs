use crate::mark::{cleared, held};
use crate::view::{View, alert, is_folder, reply};
use ai_ax_client_share_patch::{Json, emit, is_text, kept};
use alloc::format;
use alloc::vec::Vec;

const _TRASH: &str = ".trash";

fn _under(id: &Json, base: &str, view: &View) -> Vec<Json> {
        let head = if is_text(id) { format!("{}/", id.text().unwrap_or("")) } else { "".into() };
        let is_in = |it: &&Json| it.part("id") == id || it.str("id").starts_with(&*head);
        let is_live = |it: &&Json| !is_folder(it) && !it.part("trashed").is_true();
        let row = |it: &Json| {
                let path = it.str("id").strip_prefix(base).unwrap_or("").trim_start_matches('/');
                [it.part("id").clone(), Json::word(path), it.part("bytes").clone()].into()
        };
        view.files().filter(is_in).filter(is_live).map(row).collect()
}

fn _saved(id: &Json, view: &View) -> Json {
        let ids = if let Json::List(ids) = id { ids } else { core::slice::from_ref(id) };
        let base = |id: &Json| view.entry(id).map_or("", |it| it.str("parent"));
        let first = ids.first().map_or("", base);
        let top = if ids.iter().all(|it| base(it) == first) { first } else { "" };
        ids.iter().flat_map(|it| _under(it, top, view)).collect::<Vec<Json>>().into()
}

fn _is_gone(id: &Json) -> bool {
        id.text().is_some_and(|it| it.starts_with(&format!("{_TRASH}/")))
}

fn _shift(name: &str, input: Json, view: &View) -> Vec<Json> {
        [[view.watched(view.facts.part("file"))].into(), view.named(name, input, reply("moved"))].concat()
}

fn _done(name: &str, id: Json, event: &Json, view: &View) -> Vec<Json> {
        let input = Json::map([("id", id)]);
        let made = if name == "move" {
                _shift(name, input.with("dir", event.part("id").clone()), view)
        } else {
                view.named(name, input, Json::Null)
        };
        [view.closed(), made, cleared(view)].concat()
}

fn _drop(event: &Json, view: &View) -> Vec<Json> {
        let from = held(&event.clone().with("id", event.part("from").clone()), view);
        if _is_gone(event.part("from")) {
                return Vec::new();
        }
        let name = if event.part("id").text() == Some(_TRASH) { "remove" } else { "move" };
        _done(name, from, event, view)
}

fn _remove(event: &Json, view: &View) -> Vec<Json> {
        let id = held(event, view);
        let is_none = matches!(&id, Json::List(ids) if ids.is_empty());
        let is_lost = event.part("isKey").is_true() && view.facts.str("mode") == "trash";
        if is_none || is_lost { Vec::new() } else { _done("remove", id, event, view) }
}

fn _pin(event: &Json, view: &View) -> Vec<Json> {
        let pins = view.facts.part("pins").list();
        let is_same = |it: &&Json| pins.contains(it) == pins.contains(event.part("id"));
        let id = match held(event, view) {
                Json::List(ids) => ids.iter().filter(is_same).cloned().collect::<Vec<Json>>().into(),
                id => id,
        };
        _done("pin", id, event, view)
}

fn _create(event: &Json, view: &View) -> Vec<Json> {
        let then = match event.str("then") {
                "entered" => reply("entered"),
                "opened" => reply("opened"),
                _ => Json::Null,
        };
        let input = kept(event, &["kind", "name"]).with("parent", Json::word(event.str("parent")));
        let (init, is_named) = (event.part("init"), event.part("name").text().is_some());
        let made = if !is_named {
                Vec::new()
        } else if is_text(init) {
                [emit("init", input.with("init", init.clone()))].into()
        } else {
                view.named("create", input, then)
        };
        [view.closed(), made].concat()
}

fn _rename(event: &Json, view: &View) -> Vec<Json> {
        if !is_text(event.part("name")) {
                return view.closed();
        }
        [view.closed(), _shift("rename", kept(event, &["id", "name"]), view)].concat()
}

fn _upload(event: &Json, view: &View) -> Vec<Json> {
        let [is_tree, is_enter] = ["isFolder", "isEnter"].map(|it| event.part(it).is_true().into());
        let asked = [("dir", Json::word(event.str("dir"))), ("isTree", is_tree), ("isEnter", is_enter)];
        [view.closed(), [emit("pick", Json::map(asked))].into()].concat()
}

fn _uploaded(event: &Json, view: &View) -> Vec<Json> {
        let top = if is_text(event.part("top")) { event.part("top") } else { event.part("dir") };
        let enter = || view.goto(&Json::map([("folder", top.clone())]), Json::Null);
        let rest = if event.part("isEnter").is_true() { enter() } else { Vec::new() };
        [view.named("sync", Json::map([]), Json::Null), rest].concat()
}

pub(crate) fn file(event: &Json, view: &View) -> Vec<Json> {
        match event.str("type") {
                "drop" => _drop(event, view),
                "remove" => _remove(event, view),
                "restore" => _done("restore", held(event, view), event, view),
                "pin" => _pin(event, view),
                "create" => _create(event, view),
                "rename" => _rename(event, view),
                "upload" => _upload(event, view),
                "uploaded" => _uploaded(event, view),
                "download" => [view.closed(), [emit("save", _saved(&held(event, view), view))].into()].concat(),
                "visit" => [emit("visit", event.part("url").clone())].into(),
                "alert" => alert(event.part("text")),
                kind => view.named(kind, Json::map([]), Json::Null),
        }
}
