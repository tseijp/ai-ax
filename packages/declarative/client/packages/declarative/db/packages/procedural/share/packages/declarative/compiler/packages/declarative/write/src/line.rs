use crate::name::{to_more, to_next};
use ai_ax_client_db_share_compiler_share::{Json, Snap, rested, said, state, told};
use alloc::vec::Vec;

const _MOST: f64 = 1000.0;

pub(crate) fn clip(text: Json) -> Json {
        ["clip".into(), text].into()
}

pub(crate) fn written(snap: &Snap, (slot, index): (f64, f64), text: Json, marks: Json) -> Vec<Json> {
        let found = snap.row(slot).zip(snap.col(index));
        found.map(|(row, col)| snap.cell(row, col, text, marks)).into_iter().collect()
}

pub(crate) fn fields(snap: &Snap) -> Vec<Json> {
        snap.facts.part("fields").list().iter().map(|it| it.part("0").clone()).collect()
}

pub fn next_col(facts: &Json) -> Json {
        to_next(facts.part("base"), &fields(&Snap::of(facts)))
}

pub(crate) fn calm() -> Json {
        state([("far", Json::Null), ("edit", Json::Null), ("menu", Json::Null)])
}

fn _size(key: &str, snap: &Snap) -> f64 {
        snap.facts.part("picked").part(key).num().unwrap_or(1.0).clamp(1.0, _MOST)
}

fn _lined(aim: &Json, row: Json, kind: &'static str) -> Json {
        [aim.span(0, 4), &[row, kind.into()]].concat().into()
}

fn _row(snap: &Snap) -> Json {
        let op = Json::map([("type", "row.add".into())]);
        let op = ["id", "page"].into_iter().fold(op, |it, key| it.with(key, snap.facts.part(key).clone()));
        let lane = snap.lane().map(|it| Json::Map([(said(it.part("0")).into(), it.part("1").clone())].into()));
        lane.map_or(op.clone(), |it| op.with("cells", it))
}

pub(crate) fn ended(snap: &Snap) -> Vec<Json> {
        let top = (snap.num("last") + 2.0 - snap.num("tall")).max(1.0);
        [told(_row(snap), "", Json::Null), rested([("top", top.into()), ("skip", 0.0.into())])].into()
}

pub(crate) fn rows(slot: f64, index: f64, step: f64, snap: &Snap) -> Vec<Json> {
        let (size, was) = (_size("0", snap), snap.at().unwrap_or((0.0, 0.0)));
        let edge = snap.range().filter(|_| size > 1.0).map(|it| Json::Num(it[usize::from(step > 0.0)].0));
        let Some(row) = edge.as_ref().or(snap.row(slot)).and_then(Json::num).map(|it| it + step) else {
                return ended(snap);
        };
        let op = _row(snap).with("at", row).with("size", size);
        let place = if snap.is_flat() { row } else { snap.place(slot) };
        let index = if index < 0.0 { was.1 } else { index };
        let index = if size > 1.0 { 0.0 } else { index };
        let aim = snap.aimed(place, index, if size > 1.0 { 0.0 } else { was.1 });
        let last = row + size - 1.0;
        let far = (size > 1.0).then(|| _lined(&snap.aimed(last, 0.0, 0.0), last.into(), "row"));
        let at = [aim.span(0, 4), &[row.into()]].concat().into();
        let made = (0..size as usize).map(|it| (row + it as f64).into()).collect::<Vec<Json>>();
        let ends = if snap.is_whole() { Json::Null } else { made.into() };
        [told(op, "", Json::map([("at", at), ("ends", ends), ("far", far.unwrap_or_default())])), calm()].into()
}

pub(crate) fn cols(base: &Json, (slot, index): (f64, f64), step: f64, snap: &Snap) -> Vec<Json> {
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
        [told(op, "", Json::map([("at", at), ("far", last.unwrap_or_default())])), calm()].into()
}
