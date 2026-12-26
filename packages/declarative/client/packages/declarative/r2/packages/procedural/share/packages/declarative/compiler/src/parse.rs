use crate::mark::keyed;
use ai_ax_client_share_patch::{Json, kept};

fn _event(kind: &'static str, from: &Json, names: &[&'static str]) -> Json {
        kept(from, names).with("type", kind)
}

fn _key(event: &Json) -> Option<Json> {
        let key = event.str("key").to_ascii_lowercase();
        let [meta, shift] = ["meta", "shift"].map(|it| event.part(it).is_true());
        if event.part("alt").is_true() {
                return None;
        }
        let span = event.part("span").num().unwrap_or(1.0);
        let kind = match (&*key, meta, shift) {
                ("arrowdown", false, _) => return Some(keyed("step", event, span)),
                ("arrowup", false, _) => return Some(keyed("step", event, -span)),
                ("arrowright", false, _) if span > 1.0 => return Some(keyed("step", event, 1.0)),
                ("arrowleft", false, _) if span > 1.0 => return Some(keyed("step", event, -1.0)),
                ("delete" | "backspace", _, false) => return Some(keyed("remove", event, 0.0)),
                ("enter", false, false) => return Some(keyed("enter", event, 0.0)),
                ("a", true, false) => {
                        return Some(keyed("checkAll", event, 0.0).with("ids", event.part("rows").clone()));
                }
                ("escape", _, _) => "close",
                ("z", true, false) => "undo",
                ("z", true, true) | ("y", true, _) => "redo",
                _ => return None,
        };
        Some(_event(kind, &Json::Null, &[]).with("isKey", true))
}

fn _click(event: &Json) -> Json {
        if event.str("zone") != "tree" {
                return _event("select", event, &["id", "meta", "shift", "rows", "isTouch"]);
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
                "drop" => {
                        Some(event.clone()).filter(|it| it.part("from").is_true() && it.part("from") != it.part("id"))
                }
                _ => Some(event.clone()),
        }
}
