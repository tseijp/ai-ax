use crate::add::{add, insert, load, remove};
use crate::csv::to_grid;
use crate::mark::made;
use crate::row::{clip, one, send, shut, state};
use crate::snap::{NONE, Snap};
use ai_ax_client_share::{Json, print, said};
use alloc::string::String;
use alloc::vec::Vec;

fn _copied(event: &Json, snap: &Snap) -> Json {
        let (slot, index) = snap.spot();
        let joined = |texts: Vec<Json>, by: &str| texts.iter().map(said).collect::<Vec<String>>().join(by).into();
        match event.str("kind") {
                "row" => joined(snap.cols.iter().map(|it| snap.text(slot, it.part("0"))).collect(), "\t"),
                "col" => {
                        let col = snap.col(index).unwrap_or(&Json::Null);
                        joined((0..snap.rows.len()).map(|at| snap.text(at as f64, col)).collect(), "\n")
                }
                _ => snap.said_at((slot, index)),
        }
}

fn _wiped(event: &Json, snap: &Snap) -> Vec<Json> {
        let (slot, index) = snap.spot();
        let page = ("page", snap.facts.part("page").clone());
        let made = match event.str("kind") {
                "row" => snap.row(slot).map(|row| send("row.clear", [page, ("row", row.clone())])),
                "col" => snap.col(index).map(|col| send("col.clear", [page, ("col", col.clone())])),
                _ => return snap.written((slot, index), "".into(), [].into()),
        };
        made.into_iter().collect()
}

fn _paste(event: &Json, snap: &Snap) -> Vec<Json> {
        let (slot, index) = snap.spot();
        let grid = to_grid(event.str("text"));
        let cell = |(dy, dx, text): (usize, usize, Json)| {
                let (row, col) = (snap.row(slot + dy as f64)?, snap.col(index + dx as f64)?);
                Some(snap.cell(row, col, text, [].into()))
        };
        let line = |(dy, line): (usize, Vec<Json>)| line.into_iter().enumerate().map(move |(dx, text)| (dy, dx, text));
        grid.into_iter().enumerate().flat_map(line).filter_map(cell).chain([shut()]).collect()
}

fn _kind(event: &Json, snap: &Snap) -> Vec<Json> {
        let index = event.part("index").num().unwrap_or(-1.0);
        let styled = |name: &'static str, value: Json| snap.styled(&0.0.into(), index, &name.into(), value);
        let kind = if event.str("kind") == "text" { Json::Null } else { event.part("kind").clone() };
        let shown = |it: &Json| if *it == Json::Null { Json::Null } else { print(it).into() };
        let options = event.get("options").map(|it| styled("options", shown(it))).unwrap_or_default();
        [styled("kind", kind), options, one(shut())].concat()
}

fn _mark(event: &Json, snap: &Snap) -> Vec<Json> {
        let (edit, name, value) = (snap.facts.part("edit"), event.str("name"), event.get("value"));
        let [start, stop] = ["start", "stop"].map(|it| edit.part(it).num().unwrap_or(0.0));
        if edit.is_true() {
                let next = || made(&said(edit.part("text")), edit.part("marks").list(), (start, stop), name, value);
                return (start < stop).then(|| state([("edit", edit.clone().with("marks", next()))])).into_iter().collect();
        }
        let (text, marks) = (snap.said(), snap.marks());
        let size = said(&text).encode_utf16().count() as f64;
        let marks = made(&said(&text), marks.list(), (0.0, size), name, value);
        snap.written(snap.sel().unwrap_or(NONE), text, marks)
}

pub(crate) fn write(event: &Json, snap: &Snap) -> Option<Vec<Json>> {
        let index = event.part("index").num().unwrap_or(-1.0);
        Some(match event.str("type") {
                "clear" if snap.said().is_true() => snap.written(snap.sel().unwrap_or(NONE), "".into(), [].into()),
                "clear" => Vec::new(),
                "put" => snap.written(snap.spot(), event.part("text").clone(), [].into()),
                "add" => add(event, snap),
                "insert" => insert(event, snap),
                "remove" => remove(event, snap),
                "wipe" => [_wiped(event, snap), one(shut())].concat(),
                "copy" => [clip(_copied(event, snap)), shut()].into(),
                "cut" => [one(clip(_copied(event, snap))), _wiped(event, snap), one(shut())].concat(),
                "paste" => _paste(event, snap),
                "resize" => {
                        let drag = snap.facts.part("drag");
                        let width = || snap.styled(&0.0.into(), index, &"width".into(), said(drag.part("1")).into());
                        let made = if drag.part("0") == event.part("index") { width() } else { Vec::new() };
                        [made, one(state([("drag", Json::Null)]))].concat()
                }
                "kind" => _kind(event, snap),
                "mark" => _mark(event, snap),
                "paint" => {
                        let value = Some(event.part("value")).filter(|it| it.is_true()).cloned().unwrap_or_default();
                        let target = snap.target().filter(|it| it.row != Json::Num(0.0));
                        target.map(|it| snap.styled(&it.row, it.index as f64, event.part("name"), value)).unwrap_or_default()
                }
                "load" => load(event, snap),
                _ => return None,
        })
}
