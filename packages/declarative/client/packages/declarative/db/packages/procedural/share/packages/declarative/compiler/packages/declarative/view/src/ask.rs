use crate::land::{WIDTH, found, lefts, seen_from};
use ai_ax_client_db_share_compiler_share::{Json, MADE, NEW, Snap, WAIT, state, told, view_of};
use alloc::vec::Vec;

const _SPARE: f64 = 6.0;

const _MOST: f64 = 200.0;

fn _seen(snap: &Snap, ends: &[f64], spare: f64) -> Vec<Json> {
        let (start, stop) = (snap.num("left") - spare, snap.num("left") + snap.num("wide") + spare);
        let is_seen = |at: &usize| ends.get(*at) < Some(&stop) && ends.get(at + 1) > Some(&start);
        (0..snap.cols.len()).filter(is_seen).map(|at| snap.cols[at].part("0").clone()).collect()
}

fn _cols(snap: &Snap) -> Json {
        let (head, ends) = (snap.facts.part("head").list(), lefts(snap));
        let is_held = _seen(snap, &ends, 0.0).iter().all(|it| head.contains(it));
        if is_held { snap.facts.part("asked").clone() } else { _seen(snap, &ends, _SPARE).into() }
}

pub(crate) fn want_of(snap: &Snap) -> Json {
        let (facts, page) = (snap.facts, snap.facts.part("page"));
        if !page.is_true() {
                return Json::Null;
        }
        let kept = ["id", "page", "top", "skip"].into_iter();
        let op = kept.fold(view_of(snap).with("type", "window"), |op, it| op.with(it, facts.part(it).clone()));
        let op = if snap.is_flat() { op.with("skip", 0.0) } else { op };
        let op = op.with("size", snap.size()).with("first", _MOST.min(snap.num("wide") + _SPARE));
        op.with("cols", if facts.part("shown") == page { _cols(snap) } else { Json::Null })
}

pub(crate) fn is_typed(row: &Json, snap: &Snap) -> bool {
        row.is_true() && snap.facts.part("edit").part("row") == row
}

pub(crate) fn is_lost(aim: &Json, snap: &Snap) -> bool {
        let (row, place) = (aim.part("4"), aim.part("0").num().map_or(-1.0, |it| it - snap.num("from")));
        let is_near = place >= 0.0 && (snap.is_end() || place < snap.rows.len() as f64);
        (is_near || is_typed(row, snap)) && !snap.is_flat() && row.is_true() && found(row, snap).is_none()
}

fn _found(place: f64, snap: &Snap) -> Json {
        let (at, was) = (snap.facts.part("at"), snap.at().unwrap_or_default());
        let kept = if place < 0.0 { &[Json::Null][..] } else { at.list().get(4..).unwrap_or_default() };
        let place = if place < 0.0 { was.0 } else { place };
        let at: Json = [&[place.into()], at.list().get(1..4).unwrap_or_default(), kept].concat().into();
        let far = Some(snap.facts.part("far")).filter(|it| matches!(it.part("5").text(), Some("col" | "page")));
        Json::map([("at", at), ("far", far.cloned().unwrap_or_default()), ("seat", Json::Null)])
}

fn _ends(facts: &Json) -> Option<(f64, f64)> {
        let ends = facts.part("ends").list();
        let row = |it: &Json| it.num().or(it.part("0").num());
        ends.first().and_then(row).zip(ends.last().and_then(row))
}

pub(crate) fn ended(snap: &Snap) -> Option<Vec<Json>> {
        let (top, to) = _ends(snap.facts).filter(|_| snap.facts.part("shown").is_true())?;
        if !snap.is_flat() {
                return Some([state([("ends", Json::Null)])].into());
        }
        let is_own = |it: &[(f64, f64); 2]| it[0].0 == top && it[1].0 < to;
        let far = snap.range().filter(is_own).map(|it| snap.aimed(to, it[1].1, it[1].1));
        let next = [("ends", Json::Null), ("far", far.unwrap_or(snap.facts.part("far").clone()))];
        Some([state(next)].into())
}

pub(crate) fn sought(snap: &Snap) -> Option<Vec<Json>> {
        let (row, seat, is_lost) =
                (snap.facts.part("at").part("4"), snap.facts.part("seat"), snap.facts.str("lost") == "at");
        if let Some(place) = seat.num() {
                let next = if is_lost { _found(place, snap) } else { Json::map([("seat", Json::Null)]) };
                let from = (is_lost && place >= 0.0).then(|| seen_from(place, snap.num("skip"), 1.0, snap));
                let next = from.map_or(next.clone(), |it| next.with("skip", it));
                return Some([["state".into(), next].into()].into());
        }
        let is_whole = snap.facts.part("got") == snap.facts.part("want");
        let [page, row] = [("page", snap.facts.part("page").clone()), ("row", row.clone())];
        let op = || [("type", "seat".into()), page, row, ("view", view_of(snap))];
        let ask = || [state([("seat", true.into())]), told(Json::map(op()), "seat", Json::Null)].into();
        (is_lost && is_whole && *seat == Json::Null).then(ask)
}

pub(crate) fn open<'a>(facts: &'a Json, kind: &'a str) -> impl DoubleEndedIterator<Item = &'a Json> {
        let page = facts.part("page");
        facts.part("open").list().iter().filter(move |it| it.str("type") == kind && it.part("page") == page)
}

pub(crate) fn answered(facts: &Json) -> Json {
        let (at, far, snap) = (facts.part("at"), facts.part("far"), Snap::of(facts));
        let row = |it: &Json| if it.list().is_empty() { it.clone() } else { it.part("0").clone() };
        let facts = &facts.clone().with("keep", snap.keeping(facts.part("ends").list().iter().map(row)));
        let is_sent = open(facts, "cells").any(|it| ["row", "view"].iter().all(|key| *it.part(key) == Json::Null));
        if at.str("5") != WAIT || is_sent || !facts.part("shown").is_true() {
                return facts.clone();
        }
        let Some((top, to)) = _ends(facts) else {
                return facts.clone().with("at", [at.span(0, 5), &[NEW.into()]].concat()).with("far", Json::Null);
        };
        if !snap.is_flat() {
                return facts
                        .clone()
                        .with("at", [at.span(0, 4), &[top.into(), MADE.into()]].concat())
                        .with("far", Json::Null);
        }
        let far = if far.is_true() { [&[to.into()], far.span(1, usize::MAX)].concat().into() } else { Json::Null };
        facts.clone().with("at", [&[top.into()], at.span(1, 5), &[0.0.into()]].concat()).with("far", far)
}

pub(crate) fn slot_of(at: &Json, snap: &Snap) -> Option<f64> {
        let (place, row) = (at.part("0").num()?, at.part("4"));
        if is_typed(row, snap) {
                return found(row, snap);
        }
        let is_late = at.part("5").num().is_some() && place > snap.num("last") && snap.is_flat();
        let is_under = is_late || [NEW, WAIT].contains(&at.str("5"));
        if is_under { snap.is_end().then_some(snap.rows.len() as f64) } else { snap.slot_at(place) }
}

pub(crate) fn grown(at: &Json, slot: Option<f64>, next: Json, snap: &Snap) -> Json {
        let is_last = !snap.cols.is_empty() && at.part("1").num() == Some(snap.cols.len() as f64);
        let row = (slot == Some(snap.rows.len() as f64)).then(|| Json::from([at.part("0").clone()]));
        let col = (is_last && *at.part("3") == Json::Null).then(|| Json::from([next, WIDTH.into(), "text".into()]));
        Json::map([("row", row.unwrap_or_default()), ("col", col.unwrap_or_default())])
}
