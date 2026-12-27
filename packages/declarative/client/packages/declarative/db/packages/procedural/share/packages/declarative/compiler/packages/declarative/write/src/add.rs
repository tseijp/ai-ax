use crate::line::{calm, cols, ended, fields, rows};
use crate::name::{to_name, to_names, to_next, to_unique};
use crate::span::{taken, topped};
use ai_ax_client_db_share_compiler_share::{Json, Snap, fresh, said, send, state};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _BATCH: usize = 2000;

pub(crate) fn based(event: &Json, rest: &Json) -> Json {
        event.get("base").filter(|it| **it != Json::Null).unwrap_or(rest).clone()
}

pub(crate) fn add(event: &Json, snap: &Snap) -> Vec<Json> {
        let is_page = event.str("kind") == "page";
        let names = if is_page { snap.facts.part("pages").list().to_vec() } else { fields(snap) };
        let name = to_next(&based(event, event.part("kind")), &names);
        if is_page {
                return [send("page.add", [("page", name.clone())]), fresh(name)].into();
        }
        if event.str("kind") != "col" {
                return ended(snap);
        }
        let styles = event.get("as").map(|it| Json::map([("kind", it.clone())]));
        let page = ("page", snap.facts.part("page").clone());
        [send("col.add", [page, ("col", name), ("styles", styles.unwrap_or_default())])].into()
}

fn _topped(at: Json) -> Json {
        state([("at", at), ("far", Json::Null), ("edit", Json::Null), ("menu", Json::Null)])
}

pub(crate) fn insert(event: &Json, snap: &Snap) -> Vec<Json> {
        let (spot, step) = (snap.spot(), if event.str("side") == "after" { 1.0 } else { 0.0 });
        if event.str("kind") == "row" {
                rows(spot.0, spot.1, step, snap)
        } else {
                cols(&based(event, &"col".into()), spot, step, snap)
        }
}

pub(crate) fn remove(event: &Json, snap: &Snap) -> Vec<Json> {
        let page = ("page", snap.facts.part("page").clone());
        let rest = snap.facts.part("pages").list().iter().find(|it| **it != page.1);
        let made = match event.str("kind") {
                "page" => rest.map(|it| [send("page.del", [page]), fresh(it.clone())]),
                kind => taken(kind, snap).map(|it| [it, topped(kind, snap).map_or_else(calm, _topped)]),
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
