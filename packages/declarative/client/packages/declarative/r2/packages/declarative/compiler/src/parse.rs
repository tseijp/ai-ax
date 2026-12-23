use ai_ax_client_share::{Json, kept};

fn _event(kind: &'static str, from: &Json, names: &[&'static str]) -> Json {
        kept(from, names).with("type", kind)
}

fn _key(event: &Json) -> Option<Json> {
        let key = event.str("key").to_ascii_lowercase();
        let [meta, shift] = ["meta", "shift"].map(|it| event.part(it).is_true());
        let kind = match (&*key, meta, shift) {
                ("escape", _, _) => "close",
                ("z", true, false) => "undo",
                ("z", true, true) | ("y", true, _) => "redo",
                _ => return None,
        };
        Some(_event(kind, &Json::Null, &[]))
}

fn _click(event: &Json) -> Json {
        if event.str("zone") != "tree" {
                return _event("select", event, &["id"]);
        }
        if event.part("isFolder").is_true() {
                return _event("folder", event, &["id"]).with("isFold", true);
        }
        _event("pick", event, &["id"])
}

pub(crate) fn parse(event: &Json) -> Option<Json> {
        match event.str("type") {
                "key" => _key(event),
                "click" => Some(_click(event)),
                "dblclick" => Some(_event("open", event, &["id"])),
                "context" => Some(_event("menu", event, &["id", "x", "y"])),
                "drop" => Some(event.clone()).filter(|it| it.part("from").is_true() && it.part("from") != it.part("id")),
                _ => Some(event.clone()),
        }
}
