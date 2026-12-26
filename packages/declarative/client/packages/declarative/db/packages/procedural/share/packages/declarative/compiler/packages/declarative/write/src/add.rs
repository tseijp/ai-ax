use crate::name::{to_more, to_name, to_names, to_next, to_unique};
use crate::span::{taken, topped};
use ai_ax_client_db_share_compiler_share::{Json, Snap, fresh, rested, said, send, state, told};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _BATCH: usize = 2000;

const _MOST: f64 = 1000.0;

pub(crate) fn fields(snap: &Snap) -> Vec<Json> {
        snap.facts.part("fields").list().iter().map(|it| it.part("0").clone()).collect()
}

pub(crate) fn based(event: &Json, rest: &Json) -> Json {
        event.get("base").filter(|it| **it != Json::Null).unwrap_or(rest).clone()
}

pub(crate) fn add(event: &Json, snap: &Snap) -> Vec<Json> {
        let is_page = event.str("kind") == "page";
        let names = if is_page { snap.facts.part("pages").list().to_vec() } else { fields(snap) };
        let name = to_next(&based(event, event.part("kind")), &names);
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        if is_page {
                return [send("page.add", [("page", name.clone())]), fresh(name)].into();
        }
        if event.str("kind") != "col" {
                let top = (snap.num("last") + 2.0 - snap.num("tall")).max(1.0);
                return [send("row.add", [id, page]), rested([("top", top.into()), ("skip", 0.0.into())])].into();
        }
        let styles = event.get("as").map(|it| Json::map([("kind", it.clone())]));
        [send("col.add", [page, ("col", name), ("styles", styles.unwrap_or_default())])].into()
}

fn _calm() -> Json {
        state([("far", Json::Null), ("edit", Json::Null), ("menu", Json::Null)])
}

fn _topped(at: Json) -> Json {
        state([("at", at), ("far", Json::Null), ("edit", Json::Null), ("menu", Json::Null)])
}

fn _size(key: &str, snap: &Snap) -> f64 {
        snap.facts.part("picked").part(key).num().unwrap_or(1.0).clamp(1.0, _MOST)
}

fn _lined(aim: &Json, row: Json, kind: &'static str) -> Json {
        [aim.span(0, 4), &[row, kind.into()]].concat().into()
}

fn _rows(slot: f64, index: f64, step: f64, snap: &Snap) -> Vec<Json> {
        let (size, was) = (_size("0", snap), snap.at().unwrap_or((0.0, 0.0)));
        let edge = snap.range().filter(|_| size > 1.0).map(|it| Json::Num(it[usize::from(step > 0.0)].0));
        let Some(row) = edge.as_ref().or(snap.row(slot)).and_then(Json::num).map(|it| it + step) else {
                return Vec::new();
        };
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let lane = snap.lane().map(|it| Json::Map([(said(it.part("0")).into(), it.part("1").clone())].into()));
        let op = Json::map([("type", "row.add".into()), id, page, ("at", row.into()), ("size", size.into())]);
        let op = lane.map_or(op.clone(), |it| op.with("cells", it));
        let place = if snap.is_flat() { row } else { snap.place(slot) };
        let index = if index < 0.0 { was.1 } else { index };
        let index = if size > 1.0 { 0.0 } else { index };
        let aim = snap.aimed(place, index, if size > 1.0 { 0.0 } else { was.1 });
        let last = row + size - 1.0;
        let far = (size > 1.0).then(|| _lined(&snap.aimed(last, 0.0, 0.0), last.into(), "row"));
        let at = [aim.span(0, 4), &[row.into()]].concat().into();
        let made = (0..size as usize).map(|it| (row + it as f64).into()).collect::<Vec<Json>>();
        let ends = if snap.is_whole() { Json::Null } else { made.into() };
        [told(op, "", Json::map([("at", at), ("ends", ends), ("far", far.unwrap_or_default())])), _calm()].into()
}

fn _cols(base: &Json, (slot, index): (f64, f64), step: f64, snap: &Snap) -> Vec<Json> {
        let (size, was) = (_size("1", snap), snap.at().unwrap_or((0.0, 0.0)));
        let edge = snap.range().filter(|_| size > 1.0).map(|it| it[usize::from(step > 0.0)].1);
        let (index, cols) = (edge.unwrap_or(index) + step, to_more(base, &mut fields(snap), size as usize));
        let before = snap.col(index).cloned().unwrap_or("".into());
        let named = |name: &Json| {
                let aim = snap.aimed(if slot < -1.0 { was.0 } else { snap.place(slot) }, index, index);
                Json::List([aim.span(0, 3), core::slice::from_ref(name), aim.span(4, usize::MAX)].concat())
        };
        let last = cols.last().filter(|_| size > 1.0).map(|it| _lined(&named(it), Json::Null, "col"));
        let (at, col) = (named(&cols[0]), if size > 1.0 { cols.clone().into() } else { cols[0].clone() });
        let op = Json::map([
                ("type", "col.add".into()),
                ("page", snap.facts.part("page").clone()),
                ("col", col),
                ("before", before),
        ]);
        [told(op, "", Json::map([("at", at), ("far", last.unwrap_or_default())])), _calm()].into()
}

pub(crate) fn insert(event: &Json, snap: &Snap) -> Vec<Json> {
        let (spot, step) = (snap.spot(), if event.str("side") == "after" { 1.0 } else { 0.0 });
        if event.str("kind") == "row" {
                _rows(spot.0, spot.1, step, snap)
        } else {
                _cols(&based(event, &"col".into()), spot, step, snap)
        }
}

pub(crate) fn remove(event: &Json, snap: &Snap) -> Vec<Json> {
        let page = ("page", snap.facts.part("page").clone());
        let rest = snap.facts.part("pages").list().iter().find(|it| **it != page.1);
        let made = match event.str("kind") {
                "page" => rest.map(|it| [send("page.del", [page]), fresh(it.clone())]),
                kind => taken(kind, snap).map(|it| [it, topped(kind, snap).map_or_else(_calm, _topped)]),
        };
        made.into_iter().flatten().collect()
}

pub(crate) fn load(event: &Json, snap: &Snap) -> Vec<Json> {
        let (name, rows) = (to_name(event.part("name")), event.part("rows").list());
        let name = if name.is_empty() { said(&based(event, &"page".into())) } else { name };
        let page = to_unique(name, snap.facts.part("pages").list());
        let width = |row: &Json| row.list().iter().rposition(Json::is_true).map_or(0, |it| it + 1);
        let mut heads = event.part("names").list().to_vec();
        heads.resize(rows.iter().map(width).max().unwrap_or(0).max(width(event.part("names"))), "".into());
        let names: Json = to_names(&heads).into();
        if names.list().is_empty() {
                let note = |text: String| state([("note", text.into())]);
                return ["".into(), format!("not a table: {}", said(event.part("name")))].map(note).into();
        }
        let part = |rows: &[Json]| {
                send("import", [("page", page.clone()), ("names", names.clone()), ("rows", rows.to_vec().into())])
        };
        let first = rows.is_empty().then(|| part(&[]));
        first.into_iter().chain(rows.chunks(_BATCH).map(part)).chain([fresh(page.clone())]).collect()
}
