use crate::view::{FILES, View, alert, is_folder, reply};
use ai_ax_client_share::{Json, emit, is_text, kept};
use alloc::format;
use alloc::vec::Vec;

const _TRASH: &str = ".trash";

fn _saved(id: &Json, view: &View) -> Vec<Json> {
        let head = if is_text(id) { format!("{}/", id.text().unwrap_or("")) } else { "".into() };
        let found = view.entry(id);
        let Json::Map(facts) = view.facts else { return Vec::new() };
        let is_in = |it: &&Json| {
                let is_live = !is_folder(it) && !it.part("trashed").is_true();
                is_live && it.str("id").starts_with(&*head) && (found.is_some() || head.is_empty())
        };
        let files = facts.iter().filter(|it| it.0.starts_with(FILES)).map(|it| &it.1);
        let one = found.filter(|it| !is_folder(it));
        let list: Vec<&Json> = if one.is_some() { one.into_iter().collect() } else { files.filter(is_in).collect() };
        list.into_iter().map(|it| [it.part("id").clone(), it.part("name").clone()].into()).collect()
}

fn _drop(event: &Json, view: &View) -> Vec<Json> {
        let (from, to) = (event.part("from").clone(), event.part("id").clone());
        if from.text().is_some_and(|it| it.starts_with(&format!("{_TRASH}/"))) {
                return Vec::new();
        }
        if to.text() == Some(_TRASH) {
                return view.named("remove", Json::map([("id", from)]), Json::Null);
        }
        view.named("move", Json::map([("id", from), ("dir", to)]), Json::Null)
}

fn _create(event: &Json, view: &View) -> Vec<Json> {
        let then = match event.str("then") {
                "entered" => reply("entered"),
                "opened" => reply("opened"),
                _ => Json::Null,
        };
        let input = kept(event, &["kind", "name"]).with("parent", Json::word(event.str("parent")));
        let is_named = event.part("name").text().is_some();
        let made = if is_named { view.named("create", input, then) } else { Vec::new() };
        [view.closed(), made].concat()
}

fn _rename(event: &Json, view: &View) -> Vec<Json> {
        let is_named = is_text(event.part("name"));
        let made = if is_named { view.named("rename", kept(event, &["id", "name"]), Json::Null) } else { Vec::new() };
        [view.closed(), made].concat()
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
                "create" => _create(event, view),
                "rename" => _rename(event, view),
                "upload" => _upload(event, view),
                "uploaded" => _uploaded(event, view),
                "download" => [view.closed(), [emit("save", _saved(event.part("id"), view).into())].into()].concat(),
                "visit" => [emit("visit", event.part("url").clone())].into(),
                "alert" => alert(event.part("text")),
                kind => view.named(kind, Json::map([]), Json::Null),
        }
}
