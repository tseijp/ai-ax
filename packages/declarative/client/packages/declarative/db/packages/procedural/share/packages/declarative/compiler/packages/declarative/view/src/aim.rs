use crate::land::{below, first, is_known, landed, last, left, opening, seen_from, to_plain};
use crate::roll::committed;
use ai_ax_client_db_share_compiler_share::{Json, NEW, Snap, Target, one, said, state};
use alloc::vec::Vec;

fn _shown(from: f64, index: f64, snap: &Snap) -> Json {
        Json::map([(snap.key(), from.into()), ("left", left(index, 0.0, snap).into()), ("far", Json::Null)])
}

pub(crate) fn moved(event: &Json, snap: &Snap) -> Vec<Json> {
        let (is_reach, is_tab) = (event.part("reach").is_true(), event.part("tab").is_true());
        let far = Some("far").filter(|it| is_reach && snap.pair(it).is_some());
        let was = snap.facts.part(far.unwrap_or("at"));
        let Some((place, index)) = snap.pair(far.unwrap_or("at")) else { return Vec::new() };
        let [dx, dy] = ["dx", "dy"].map(|it| event.part(it).num().unwrap_or(0.0));
        let side = (snap.cols.len() as f64 - 1.0).max(0.0);
        let start = snap.facts.part("at").get("2").and_then(Json::num).filter(|_| is_tab);
        let is_more = index > side || (dx == 1.0 && !is_tab);
        let edge = side + f64::from(u8::from(is_more && !is_reach && dx <= 1.0 && !snap.cols.is_empty()));
        let index = start.filter(|_| dy != 0.0).unwrap_or((index + dx).min(edge).max(0.0));
        if is_reach && snap.is_open() {
                return Vec::new();
        }
        if let Some(kind) = opening(dy, snap).filter(|_| !is_reach) {
                let at = snap.opened(index, start.unwrap_or(index), kind);
                return one(["state".into(), _shown(below(snap), index, snap).with("at", at)].into());
        }
        let over = was.part("5").num().unwrap_or(0.0) + dy;
        if !is_reach && place > 0.0 && dy.abs() == 1.0 && over >= 0.0 && !is_known(place, snap) {
                let col = snap.col(index).cloned().unwrap_or_default();
                let at = [place.into(), index.into(), start.unwrap_or(index).into(), col, Json::Null, over.into()];
                let was = snap.num(snap.key());
                let from = if seen_from(place + over, was, 1.0, snap) == was { was } else { place };
                return one(["state".into(), _shown(from, index, snap).with("at", at)].into());
        }
        let is_under = snap.is_open() && !snap.rows.is_empty();
        let [on, by] = if is_under { [last(snap), dy + 1.0] } else { [place, dy] };
        let (place, from) = landed(on, by, is_reach, snap);
        let aim = snap.aimed(place, index, start.unwrap_or(index));
        let line = [("row", dx), ("col", dy)].into_iter().find(|it| is_reach && it.1 == 0.0 && was.str("5") == it.0);
        let rest = if dy == 0.0 { was.span(4, if is_reach { 5 } else { 6 }) } else { aim.span(4, 5) };
        let aim: Json = [aim.span(0, 4), rest, line.map(|it| it.0.into()).as_slice()].concat().into();
        let aims = if is_reach { Json::map([("far", aim)]) } else { Json::map([("at", aim), ("far", Json::Null)]) };
        let aims = from.map_or(aims.clone(), |it| aims.with(snap.key(), it)).with("left", left(index, 0.0, snap));
        one(["state".into(), aims].into())
}

pub(crate) fn commit(event: &Json, snap: &Snap) -> Vec<Json> {
        [committed(snap), one(state([("edit", Json::Null)])), moved(event, snap)].concat()
}

pub(crate) fn picked(event: &Json, snap: &Snap) -> Vec<Json> {
        let [slot, index] = ["slot", "index"].map(|it| event.part(it).num().unwrap_or(-2.0));
        let is_reach = event.part("reach").is_true() && snap.at().is_some() && !snap.is_open();
        if !is_reach && snap.is_end() && slot >= snap.rows.len() as f64 {
                let calm = state([("far", Json::Null), ("edit", Json::Null), ("note", "".into())]);
                let at = snap.opened(index, index, NEW);
                let next = state([("at", at), (snap.key(), below(snap).into()), ("menu", Json::Null)]);
                return [committed(snap), [calm, next].into()].concat();
        }
        let aim = snap.aimed(snap.place(slot), index, index);
        let [at, far] = if is_reach { [snap.facts.part("at").clone(), aim] } else { [aim, Json::Null] };
        let left = if index < snap.cols.len() as f64 { snap.num("left") } else { left(index, 0.0, snap) };
        let next = [("at", at), ("far", far), ("edit", Json::Null), ("menu", Json::Null), ("note", "".into())];
        [committed(snap), one(["state".into(), Json::map(next).with("left", left)].into())].concat()
}

pub(crate) fn whole(event: &Json, snap: &Snap) -> Vec<Json> {
        let (at, tall) = (snap.at().unwrap_or((first(snap), 0.0)), snap.rows.len() as f64 - 1.0);
        let at = if snap.is_open() { (last(snap), at.1) } else { at };
        if event.str("kind") == "col" && event.part("index").num() < Some(0.0) && event.get("index").is_some() {
                return Vec::new();
        }
        let slot = event.part("slot").num().map(|it| snap.place(it.min(tall)));
        let on = (slot.unwrap_or(at.0), event.part("index").num().unwrap_or(at.1));
        let from = if event.part("reach").is_true() { at } else { on };
        let [at, far] = [from, on].map(|it| snap.aimed(it.0, it.1, it.1));
        let far = [far.list(), &[event.part("kind").clone()]].concat();
        let next = [("at", at), ("far", far.into()), ("edit", Json::Null), ("menu", Json::Null)];
        [committed(snap), one(state(next))].concat()
}

fn _worn(marks: &[Json], old: &str) -> Json {
        let size = old.encode_utf16().count() as f64;
        let is_all = |it: &&Json| size > 0.0 && it.part("0").num() <= Some(0.0) && it.part("1").num() >= Some(size);
        let whole = |it: &Json| [&[0.0.into(), 1.0.into()], it.span(2, usize::MAX)].concat().into();
        marks.iter().filter(is_all).map(whole).collect::<Vec<Json>>().into()
}

fn _brought(event: &Json, snap: &Snap) -> Option<Vec<Json>> {
        let ((place, index), is_open, was) = (snap.at()?, snap.is_open(), snap.num(snap.key()));
        let more = Some(snap.facts.part("more").part("col").part("0")).filter(|it| it.is_true());
        let is_new = is_open || more.is_some();
        let text = event.get("text").filter(|it| **it != Json::Null).cloned().or(is_new.then(|| "".into()));
        let [row, over] = ["4", "5"].map(|it| snap.facts.part("at").part(it).clone());
        let row = if place < 0.0 { 0.0.into() } else { row };
        let col = snap.col(index).or(more)?.clone();
        let at = [("row", row), ("over", over), ("place", place.into()), ("col", col), ("more", more.is_some().into())];
        let edit = |it: &Json| {
                let end = said(it).encode_utf16().count() as f64;
                Json::map(at).with("text", it.clone()).with("start", end).with("stop", end)
        };
        let from = if is_open { below(snap) } else { seen_from(if place < 0.0 { was } else { place }, was, 1.0, snap) };
        let next = _shown(from, index, snap).with("edit", text.as_ref().map_or(Json::Null, edit));
        let is_on = is_new || snap.facts.part("at").part("4").is_true() || !snap.rows.is_empty();
        is_on.then(|| one(["state".into(), next.with("menu", Json::Null)].into()))
}

pub(crate) fn edit(event: &Json, snap: &Snap) -> Vec<Json> {
        let text = event.get("text").filter(|it| **it != Json::Null);
        let is_held = |it: &Target| it.row == Json::Num(0.0) || snap.facts.part("head").list().contains(it.col);
        let is_near = snap.sel().is_some_and(|it| it.0 < snap.num("tall"));
        let Some(on) = snap.target().filter(|it| is_near && (text.is_some() || is_held(it))) else {
                return _brought(event, snap).unwrap_or_default();
        };
        let (marks, was, kind) = (snap.marks(), said(&snap.said()), snap.cols[on.index].str("2"));
        let is_turn = kind == "check" && on.row != Json::Num(0.0) && text.is_none_or(|it| it.text() == Some(" "));
        if is_turn {
                let next = if ["true", "1"].contains(&&*was.to_lowercase()) { "false" } else { "true" };
                return one(snap.cell(&on.row, on.col, next.into(), marks));
        }
        let marks = if text.is_some() { _worn(marks.list(), &was) } else { marks };
        let text = text.cloned().unwrap_or_else(|| Json::word(&to_plain(was.clone(), kind)));
        let span = ["at", "far"].map(|it| snap.facts.part(it).clone());
        let end: Json = (said(&text).encode_utf16().count() as f64).into();
        let edit = Json::map([("text", text), ("marks", marks), ("start", end.clone()), ("stop", end)]);
        let edit = edit.with("row", on.row).with("col", on.col.clone()).with("span", span);
        let left = ("left", left(on.index as f64, 0.0, snap).into());
        one(state([("menu", Json::Null), ("far", Json::Null), ("edit", edit), left]))
}
