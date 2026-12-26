use crate::key::{key, made};
use ai_ax_client_db_share_compiler_share::{Json, Snap, asked, to_rows};
use alloc::string::String;

fn _sign(value: f64) -> f64 {
        if value > 0.0 {
                3.0
        } else if value < 0.0 {
                -3.0
        } else {
                0.0
        }
}

fn _wheel(event: &Json) -> Option<Json> {
        let [dx, dy] = ["dx", "dy"].map(|it| event.part(it).num().unwrap_or(0.0));
        if dx.abs() > dy.abs() {
                made("slide", [("dx", _sign(dx).into())])
        } else {
                made("scroll", [("dy", _sign(dy).into())])
        }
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

fn _press(event: &Json, snap: &Snap) -> Option<Json> {
        let (slot, index) = (event.part("slot").num()?, event.part("index").num().filter(|it| *it >= 0.0)?);
        let is_shown = snap.is_end() && snap.facts.part("shown") == snap.facts.part("page");
        let is_same = snap.is_open() && snap.at().is_some_and(|it| it.1 == index);
        if !is_shown || slot < snap.rows.len() as f64 {
                return None;
        }
        if is_same { made("edit", []) } else { Some(asked(event, "pick", &["slot", "index"])) }
}

const _MARKS: [char; 3] = [';', '\t', ','];

fn _mark_of(text: &str) -> char {
        let bare = text.trim_start_matches(['\u{feff}', '\r', '\n']).split('"').step_by(2);
        let head: String = bare.flat_map(str::chars).take_while(|it| !['\r', '\n'].contains(it)).collect();
        _MARKS.into_iter().max_by_key(|it| head.matches(*it).count()).unwrap_or(_MARKS[2])
}

fn _file(event: &Json) -> Option<Json> {
        let name = event.str("name");
        let name = name.rsplit_once('.').filter(|it| !it.1.is_empty()).map_or(name, |it| it.0);
        let text = Some(event.str("text")).filter(|it| !it.contains('\0')).unwrap_or("");
        let mut rows = to_rows(text, _mark_of(text)).into_iter();
        let names = rows.next().unwrap_or([].into());
        made(
                "load",
                [
                        ("name", Json::word(name)),
                        ("names", names),
                        ("rows", rows.collect::<alloc::vec::Vec<Json>>().into()),
                ],
        )
}

pub(crate) fn parse(event: Json, snap: &Snap) -> Option<Json> {
        match event.str("type") {
                "key" => key(&event, snap),
                "wheel" => _wheel(&event),
                "press" if event.part("isCell").is_true() => None,
                "press" => _press(&event, snap).or_else(|| made("leave", [])),
                "tap" => _tap(&event, snap),
                "file" => _file(&event),
                "bold" => made("mark", [("name", "bold".into())]),
                "fill" => Some(asked(&event, "paint", &["value"]).with("name", "fill")),
                _ => Some(event),
        }
}
