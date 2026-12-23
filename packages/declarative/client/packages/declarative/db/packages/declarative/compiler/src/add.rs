use crate::name::{to_name, to_names, to_next, to_unique};
use crate::row::{fresh, rested, send, shut};
use crate::snap::Snap;
use ai_ax_client_share::{Json, said};
use alloc::vec::Vec;

const _BATCH: usize = 2000;

fn _names(snap: &Snap) -> Vec<Json> {
        snap.facts.part("fields").list().iter().map(|it| it.part("0").clone()).collect()
}

fn _based(event: &Json, rest: &Json) -> Json {
        event.get("base").filter(|it| **it != Json::Null).unwrap_or(rest).clone()
}

pub(crate) fn add(event: &Json, snap: &Snap) -> Vec<Json> {
        let is_page = event.str("kind") == "page";
        let names = if is_page { snap.facts.part("pages").list().to_vec() } else { _names(snap) };
        let name = to_next(&_based(event, event.part("kind")), &names);
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        if is_page {
                return [send("page.add", [("page", name.clone())]), fresh(name)].into();
        }
        if event.str("kind") != "col" {
                let top = (snap.num("last") + 2.0 - snap.num("tall")).max(1.0);
                return [send("row.add", [id, page]), rested([("top", top.into()), ("skip", 0.0.into())])].into();
        }
        let kind = [("name", "kind".into()), ("value", event.part("as").clone())];
        let [key, value] = kind;
        let style = send("style", [id, page.clone(), ("row", 0.0.into()), ("col", name.clone()), key, value]);
        let style = event.part("as").is_true().then_some(style);
        [send("col.add", [page, ("col", name)])].into_iter().chain(style).collect()
}

pub(crate) fn insert(event: &Json, snap: &Snap) -> Vec<Json> {
        let (slot, index) = snap.spot();
        let step = if event.str("side") == "after" { 1.0 } else { 0.0 };
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        if event.str("kind") == "row" {
                let Some(row) = snap.row(slot).and_then(Json::num) else { return Vec::new() };
                return [send("row.add", [id, page, ("at", (row + step).into())]), shut()].into();
        }
        let name = to_next(&_based(event, &"col".into()), &_names(snap));
        let before = snap.col(index + step).cloned().unwrap_or("".into());
        [send("col.add", [page, ("col", name), ("before", before)]), shut()].into()
}

pub(crate) fn remove(event: &Json, snap: &Snap) -> Vec<Json> {
        let (slot, index) = snap.spot();
        let [id, page] = ["id", "page"].map(|it| (it, snap.facts.part(it).clone()));
        let rest = snap.facts.part("pages").list().iter().find(|it| **it != page.1);
        let made = match event.str("kind") {
                "page" => rest.map(|it| [send("page.del", [page]), fresh(it.clone())]),
                "col" => snap.col(index).map(|it| [send("col.del", [page, ("col", it.clone())]), rested([])]),
                _ => snap.row(slot).map(|it| [send("row.del", [id, page, ("row", it.clone())]), rested([])]),
        };
        made.into_iter().flatten().collect()
}

pub(crate) fn load(event: &Json, snap: &Snap) -> Vec<Json> {
        let (name, rows) = (to_name(event.part("name")), event.part("rows").list());
        let name = if name.is_empty() { said(&_based(event, &"page".into())) } else { name };
        let page = to_unique(name, snap.facts.part("pages").list());
        let names: Json = to_names(event.part("names").list()).into();
        if names.list().is_empty() {
                return Vec::new();
        }
        let part = |rows: &[Json]| send("import", [("page", page.clone()), ("names", names.clone()), ("rows", rows.to_vec().into())]);
        let first = rows.is_empty().then(|| part(&[]));
        first.into_iter().chain(rows.chunks(_BATCH).map(part)).chain([fresh(page.clone())]).collect()
}
