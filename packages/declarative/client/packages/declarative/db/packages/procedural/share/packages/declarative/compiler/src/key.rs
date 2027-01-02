use crate::ink::inked;
use ai_ax_client_db_share_compiler_share::{FAR, Json, Snap, pasted};

const _ARROWS: [(&str, f64, f64); 4] =
        [("ArrowUp", 0.0, -1.0), ("ArrowDown", 0.0, 1.0), ("ArrowLeft", -1.0, 0.0), ("ArrowRight", 1.0, 0.0)];

const _PAGES: [(&str, f64, f64); 4] =
        [("PageUp", 0.0, -1.0), ("PageDown", 0.0, 1.0), ("Home", -1.0, 0.0), ("End", 1.0, 0.0)];

const _BLOCKS: [&str; 2] = ["heading", "list"];

const _META: [(&str, &str, &str, &str); 7] = [
        ("a", "whole", "kind", "page"),
        (" ", "whole", "kind", "col"),
        ("c", "copy", "kind", "cell"),
        ("x", "cut", "kind", "cell"),
        ("d", "down", "kind", "cell"),
        ("r", "right", "kind", "cell"),
        ("enter", "spread", "kind", "cell"),
];

pub(crate) fn made<const N: usize>(kind: &'static str, items: [(&'static str, Json); N]) -> Option<Json> {
        Some(Json::map(items).with("type", kind))
}

fn _step(kind: &'static str, dx: f64, dy: f64) -> Option<Json> {
        made(kind, [("dx", dx.into()), ("dy", dy.into())])
}

fn _tab(kind: &'static str, dx: f64, dy: f64) -> Option<Json> {
        Some(_step(kind, dx, dy)?.with("tab", true))
}

fn _walk(key: &str, is_reach: bool, is_far: bool, snap: &Snap) -> Option<Json> {
        let (near, tall) = (_ARROWS.iter().find(|it| it.0 == key), snap.num("tall"));
        let &(name, dx, dy) = near.or_else(|| _PAGES.iter().find(|it| it.0 == key))?;
        if snap.at().is_none() {
                return made("pick", [("slot", 0.0.into()), ("index", 0.0.into())]);
        }
        let by = if name.starts_with("Page") {
                tall
        } else if is_far || near.is_none() {
                FAR
        } else {
                1.0
        };
        let dy = if is_far && dx != 0.0 && near.is_none() { dx } else { dy };
        Some(_step("move", dx * by, dy * by)?.with("reach", is_reach))
}

fn _editing(key: &str, side: f64) -> Option<Json> {
        match key {
                "Enter" => _tab("commit", 0.0, side),
                "Tab" => _tab("commit", side, 0.0),
                "Escape" => made("cancel", []),
                _ => None,
        }
}

fn _inked(event: &Json) -> Option<Json> {
        inked(event).filter(|it| !_BLOCKS.contains(&it.str("name")))
}

fn _meta(event: &Json, snap: &Snap) -> Option<Json> {
        let (low, now) = (event.str("key").to_lowercase(), event.str("now").split_once('T'));
        let [is_alt, is_shift] = ["alt", "shift"].map(|it| event.part(it).is_true());
        if let Some((day, time)) = now.filter(|_| [";", ":"].contains(&&*low) && snap.at().is_some()) {
                let text = if is_alt { [day, time].join(" ") } else { [if low == ";" { day } else { time }].concat() };
                return made("edit", [("text", text.into())]);
        }
        if is_alt {
                let is_rows = ["=", "≠"].contains(&&*low) && snap.facts.part("far").str("5") == "row";
                return is_rows.then(|| made("insert", [("kind", "row".into())])).flatten();
        }
        let is_bare = |it: &str| ["copy", "cut", "right"].contains(&it) && snap.at().is_none();
        let (_, kind, name, value) = _META.into_iter().find(|it| it.0 == low && !is_bare(it.1))?;
        made(kind, [(name, if is_shift && low == " " { "page" } else { value }.into())])
}

fn _paged(key: &str, snap: &Snap) -> Option<Json> {
        let (pages, step) = (snap.facts.part("pages").list(), _ARROWS.iter().find(|it| it.0 == key)?.2);
        let at = pages.iter().position(|it| it == snap.facts.part("page"))? as f64 + step;
        made("page", [("page", pages.get(at as usize).filter(|_| step != 0.0 && at >= 0.0)?.clone())])
}

pub(crate) fn key(event: &Json, snap: &Snap) -> Option<Json> {
        let key = event.str("key");
        let is = |name: &str| event.part(name).is_true();
        let side = if is("shift") { -1.0 } else { 1.0 };
        if is("composing") {
                return None;
        }
        let (edit, is_one) = (snap.facts.part("edit"), key.encode_utf16().count() == 1);
        let is_span = edit.part("span").part("1").is_true();
        if edit.is_true() && is("meta") && key == "Enter" {
                return if is_span { made("spread", []) } else { _step("commit", 0.0, 0.0) };
        }
        let is_line = is("alt") || is("shift") || is("soft") || edit.str("text").contains('\n');
        if edit.is_true() && key == "Enter" && is_line {
                let found = Json::map([("text", "\n".into()), ("marks", Json::List([].into()))]);
                return (!is("soft")).then(|| pasted(&edit.clone().with("found", found)).with("type", "type"));
        }
        if edit.is_true() {
                return _editing(key, side).or_else(|| _inked(event).filter(|it| it.str("type") == "mark"));
        }
        if let Some(it) = _inked(event) {
                return Some(it);
        }
        if is("alt") && !is("meta") && (!is_one || key.starts_with(|it: char| it.is_ascii_alphanumeric())) {
                return if is("shift") { None } else { _paged(key, snap) };
        }
        if let Some(it) = _walk(key, is("shift"), is("meta"), snap) {
                return Some(it);
        }
        if is("meta") {
                return _meta(event, snap);
        }
        match key {
                "Escape" if snap.facts.part("menu").is_true() => made("close", []),
                "Escape" => made("leave", []),
                " " if is("shift") => made("whole", [("kind", "row".into())]),
                "Tab" => _tab("move", side, 0.0),
                "Enter" | "F2" => made("edit", []),
                "F4" => made("redo", []),
                "Delete" | "Backspace" => made("clear", []),
                _ if is_one => made("edit", [("text", Json::word(key))]),
                _ => None,
        }
}
