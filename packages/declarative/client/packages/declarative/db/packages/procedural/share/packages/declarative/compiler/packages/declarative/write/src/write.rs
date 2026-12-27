use crate::add::{add, insert, load, remove};
use crate::fill::{down, right, spread};
use crate::line::written;
use crate::paste::paste;
use crate::span::{copied, cut, painted, wiped};
use ai_ax_client_db_share_compiler_share::{
        Json, NONE, Snap, TOGGLES, WIDE, made, one, print, said, send, shut, state,
};
use alloc::vec::Vec;

fn _styled(snap: &Snap, row: &Json, index: f64, name: &Json, value: Json) -> Vec<Json> {
        let Some(col) = snap.col(index) else { return Vec::new() };
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let [row, col] = [("row", row.clone()), ("col", col.clone())];
        one(send("style", [id, page, row, col, ("name", name.clone()), ("value", value)]))
}

fn _kind(event: &Json, snap: &Snap) -> Vec<Json> {
        let index = event.part("index").num().unwrap_or(-1.0);
        let styled = |name: &'static str, value: Json| _styled(snap, &0.0.into(), index, &name.into(), value);
        let kind = if event.str("kind") == "text" { Json::Null } else { event.part("kind").clone() };
        let shown = |it: &Json| if *it == Json::Null { Json::Null } else { print(it).into() };
        let options = event.get("options").map(|it| styled("options", shown(it))).unwrap_or_default();
        [styled("kind", kind), options, one(shut())].concat()
}

fn _lead(snap: &Snap) -> Option<(f64, f64)> {
        let [low, high] = snap.range()?;
        let slots = (0..snap.rows.len()).map(|it| it as f64).filter(|it| (low.0..=high.0).contains(&snap.place(*it)));
        let all = slots.flat_map(|slot| (low.1 as usize..=high.1 as usize).map(move |index| (slot, index as f64)));
        snap.sel().into_iter().chain(all).find(|it| !said(&snap.said_at(*it)).is_empty())
}

fn _sent(op: &Json, snap: &Snap) -> Option<Json> {
        let keys = ["type", "page", "cols", "view", "name"];
        let is_same = |it: &&Json| keys.iter().all(|key| it.part(key) == op.part(key));
        snap.facts.part("open").list().iter().rfind(is_same).map(|it| it.part("value").clone())
}

fn _mark(event: &Json, snap: &Snap) -> Vec<Json> {
        let (edit, name, value) = (snap.facts.part("edit"), event.str("name"), event.get("value"));
        let [start, stop] = ["start", "stop"].map(|it| edit.part(it).num().unwrap_or(0.0));
        if edit.is_true() {
                let next = || made(&said(edit.part("text")), edit.part("marks").list(), (start, stop), name, value);
                let made = (start < stop).then(|| state([("edit", edit.clone().with("marks", next()))]));
                return made.into_iter().collect();
        }
        if snap.range().is_some() {
                let (text, marks) =
                        _lead(snap).map_or((" ".into(), [].into()), |it| (said(&snap.said_at(it)), snap.marks_at(it)));
                let next = made(&text, marks.list(), (0.0, text.encode_utf16().count() as f64), name, value);
                let held = next.list().iter().find(|it| it.str("2") == name).map(|it| it.part("3").clone());
                let is_turn = value.is_none() && TOGGLES.contains(&name);
                let made =
                        |value| painted(if name == "clear" { Json::Null } else { Json::word(name) }, value, true, snap);
                let last = made(Json::Null).filter(|_| is_turn).and_then(|it| _sent(it.first()?.part("1"), snap));
                let turned = last.map(|it| if it == Json::Null { "1".into() } else { Json::Null });
                return made(turned.or(held).unwrap_or_default()).unwrap_or_default();
        }
        let (text, marks) = (snap.said(), snap.marks());
        let text = if name == "link" && said(&text).is_empty() { value.cloned().unwrap_or_default() } else { text };
        let size = said(&text).encode_utf16().count() as f64;
        let marks = made(&said(&text), marks.list(), (0.0, size), name, value);
        written(snap, snap.sel().unwrap_or(NONE), text, marks)
}

pub fn write(event: &Json, snap: &Snap) -> Option<Vec<Json>> {
        let (index, kind) = (event.part("index").num().unwrap_or(-1.0), event.str("kind"));
        Some(match event.str("type") {
                "clear" => wiped("cell", snap),
                "put" => written(snap, snap.spot(), event.part("text").clone(), Json::Null),
                "add" => add(event, snap),
                "insert" => insert(event, snap),
                "remove" => remove(event, snap),
                "wipe" => [wiped(kind, snap), one(shut())].concat(),
                "copy" => [copied(kind, snap), one(shut())].concat(),
                "cut" => [cut(kind, snap), one(shut())].concat(),
                "down" => down(snap),
                "right" => right(snap),
                "spread" => spread(snap),
                "paste" => paste(event, snap),
                "resize" => {
                        let drag = snap.facts.part("drag");
                        let dragged = (drag.part("0") == event.part("index")).then_some(drag.part("1"));
                        let wide = event.part("width").num().map(|it| Json::Num(it.clamp(1.0, WIDE)));
                        let styled = |it: Json| _styled(snap, &0.0.into(), index, &"width".into(), said(&it).into());
                        let was = snap.cols.get(index as usize).and_then(|it| it.get("1"));
                        let made = wide.or(dragged.cloned()).filter(|it| was != Some(it)).map(styled);
                        [made.unwrap_or_default(), one(state([("drag", Json::Null)]))].concat()
                }
                "kind" => _kind(event, snap),
                "mark" => _mark(event, snap),
                "paint" => {
                        let value = Some(event.part("value")).filter(|it| it.is_true()).cloned().unwrap_or_default();
                        if let Some(it) = painted(event.part("name").clone(), value.clone(), false, snap) {
                                return Some(it);
                        }
                        let target = snap.target().filter(|it| it.row != Json::Num(0.0));
                        target.map(|it| _styled(snap, &it.row, it.index as f64, event.part("name"), value))
                                .unwrap_or_default()
                }
                "load" => load(event, snap),
                _ => return None,
        })
}
