use crate::csv::to_rows;
use crate::row::asked;
use crate::snap::Snap;
use ai_ax_client_share::Json;

const _ARROWS: [(&str, f64, f64); 4] =
        [("ArrowUp", 0.0, -1.0), ("ArrowDown", 0.0, 1.0), ("ArrowLeft", -1.0, 0.0), ("ArrowRight", 1.0, 0.0)];

const _META: [(&str, &str, &str, &str); 7] = [
        ("z", "undo", "", ""),
        ("y", "redo", "", ""),
        ("c", "copy", "kind", "cell"),
        ("x", "cut", "kind", "cell"),
        ("b", "mark", "name", "bold"),
        ("i", "mark", "name", "italic"),
        ("u", "mark", "name", "underline"),
];

fn _made<const N: usize>(kind: &'static str, items: [(&'static str, Json); N]) -> Option<Json> {
        Some(Json::map(items).with("type", kind))
}

fn _step(kind: &'static str, dx: f64, dy: f64) -> Option<Json> {
        _made(kind, [("dx", dx.into()), ("dy", dy.into())])
}

fn _editing(key: &str, side: f64) -> Option<Json> {
        match key {
                "Enter" => _step("commit", 0.0, 1.0),
                "Tab" => _step("commit", side, 0.0),
                "Escape" => _made("cancel", []),
                _ => None,
        }
}

fn _meta(key: &str, is_shift: bool) -> Option<Json> {
        let low = key.to_lowercase();
        let (_, kind, name, value) = _META.into_iter().find(|it| it.0 == low)?;
        if low == "z" && is_shift {
                return _made("redo", []);
        }
        if name.is_empty() { _made(kind, []) } else { _made(kind, [(name, value.into())]) }
}

fn _key(event: &Json, snap: &Snap) -> Option<Json> {
        let key = event.str("key");
        let is = |name: &str| event.part(name).is_true();
        let side = if is("shift") { -1.0 } else { 1.0 };
        if is("composing") {
                return None;
        }
        if snap.facts.part("edit").is_true() {
                return _editing(key, side);
        }
        if is("meta") {
                return _meta(key, is("shift"));
        }
        if let Some(it) = _ARROWS.iter().find(|it| it.0 == key) {
                return _step("move", it.1, it.2);
        }
        match key {
                "Escape" if snap.facts.part("menu").is_true() => _made("close", []),
                "Escape" => _made("leave", []),
                "Tab" => _step("move", side, 0.0),
                "Enter" | "F2" => _made("edit", []),
                "Delete" | "Backspace" => _made("clear", []),
                _ if key.encode_utf16().count() == 1 => _made("edit", [("text", Json::word(key))]),
                _ => None,
        }
}

fn _sign(value: f64) -> f64 {
        if value > 0.0 { 3.0 } else if value < 0.0 { -3.0 } else { 0.0 }
}

fn _wheel(event: &Json) -> Option<Json> {
        let [dx, dy] = ["dx", "dy"].map(|it| event.part(it).num().unwrap_or(0.0));
        if dx.abs() > dy.abs() { _made("slide", [("dx", _sign(dx).into())]) } else { _made("scroll", [("dy", _sign(dy).into())]) }
}

fn _tap(event: &Json, snap: &Snap) -> Option<Json> {
        let (is_row, slot) = (event.str("kind") == "row", event.part("slot").num().unwrap_or(-1.0));
        let is_lost = is_row && (slot < 0.0 || slot as usize >= snap.rows.len());
        let at = |at: &str| event.part("box").part(at).clone();
        if event.part("moved").is_true() || is_lost {
                return None;
        }
        let [x, y] = if is_row { [at("2"), at("1")] } else { [at("0"), at("3")] };
        Some(asked(event, "menu", &["kind", "slot", "index"]).with("x", x).with("y", y))
}

fn _file(event: &Json) -> Option<Json> {
        let name = event.str("name");
        let name = name.rsplit_once('.').filter(|it| !it.1.is_empty()).map_or(name, |it| it.0);
        let mut rows = to_rows(event.str("text")).into_iter();
        let names = rows.next().unwrap_or([].into());
        _made("load", [("name", Json::word(name)), ("names", names), ("rows", rows.collect::<alloc::vec::Vec<Json>>().into())])
}

pub(crate) fn parse(event: Json, snap: &Snap) -> Option<Json> {
        match event.str("type") {
                "key" => _key(&event, snap),
                "wheel" => _wheel(&event),
                "press" if event.part("isCell").is_true() => None,
                "press" => _made("leave", []),
                "tap" => _tap(&event, snap),
                "file" => _file(&event),
                "bold" => _made("mark", [("name", "bold".into())]),
                "fill" => Some(asked(&event, "paint", &["value"]).with("name", "fill")),
                _ => Some(event),
        }
}
