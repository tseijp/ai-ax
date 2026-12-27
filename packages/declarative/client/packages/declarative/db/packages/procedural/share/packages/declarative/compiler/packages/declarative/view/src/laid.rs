use crate::ask::{answered, is_lost, is_typed, open, slot_of};
use crate::land::{first, found, is_known, is_past, last, picked, walk};
use ai_ax_client_db_share_compiler_share::{Json, MADE, NEW, Snap, WAIT, said, spot};
use alloc::string::String;
use alloc::vec;
use alloc::vec::Vec;

fn _wide(facts: &Json, at: usize, col: &Json) -> f64 {
        let drag = facts.part("drag").list();
        if drag.first().and_then(Json::num) == Some(at as f64) {
                return drag.get(1).and_then(Json::num).unwrap_or(0.0);
        }
        let is_width = |it: &&Json| it.str("name") == "width" && it.part("col") == col.part("0");
        let held = open(facts, "style").rfind(is_width).map(|it| it.part("value")).filter(|it| **it != Json::Null);
        let width = held.unwrap_or(col.part("1"));
        width.num().or_else(|| said(width).parse().ok()).unwrap_or(0.0)
}

fn _seen(snap: &Snap) -> Option<[f64; 4]> {
        let [(from, left), (last, right)] = snap.range()?;
        let (from, to, right) = (snap.slot(from).max(0.0), snap.slot(last), right.min(snap.cols.len() as f64 - 1.0));
        let is_over = snap.is_flat() && snap.row(to).is_some_and(|it| it.num() > Some(last));
        let to = (to - f64::from(u8::from(is_over))).min(snap.num("tall").min(snap.rows.len() as f64) - 1.0);
        (from <= to && left <= right).then_some([from, left, to, right])
}

pub(crate) fn is_over(kind: &str, (slot, index): (f64, f64), snap: &Snap) -> bool {
        let Some([from, to]) = snap.range() else { return false };
        let is_row = _seen(snap).is_some_and(|it| slot >= it[0] && slot <= it[2]);
        let is_col = index >= from.1 && index <= to.1;
        match kind {
                "cell" => is_row && is_col,
                "row" => is_row && from.1 == 0.0 && to.1 >= snap.cols.len() as f64 - 1.0,
                _ => is_col && from.0 <= first(snap) && to.0 >= last(snap),
        }
}

fn _is_held(row: &Json, snap: &Snap) -> bool {
        snap.facts.part("keep").list().contains(row) || found(row, snap).is_some()
}

fn _kept(key: &'static str, snap: &Snap) -> Json {
        let (aim, side) = (snap.facts.part(key), snap.cols.len() as f64 - 1.0);
        let Some((place, index)) = snap.pair(key).filter(|_| side >= 0.0) else { return aim.clone() };
        let (was, start) = (index, aim.part("2").num().unwrap_or(index));
        let index = snap.index_of(aim.part("3")).unwrap_or(index.min(side));
        let start = if start == was { index } else { start.min(side) };
        let (over, held) = (aim.part("5").num().filter(|_| place > 0.0), snap.facts.part("at").part("5"));
        let is_gone = over.is_some_and(|it| is_known(place, snap) && is_past(place, it, snap));
        if key == "at" && (is_gone || aim.str("5") == NEW) {
                return snap.opened(index, start, NEW);
        }
        let is_tied = key == "far" && *held != Json::Null && *held != MADE.into();
        if is_tied || aim.str("5") == WAIT || (over.is_some() && !is_known(place, snap)) {
                return aim.clone();
        }
        let row = Some(aim.part("4")).filter(|it| it.is_true() && (!snap.is_flat() || is_typed(it, snap)));
        let slot = row.map_or(snap.slot_at(place).filter(|_| over.is_none()), |it| found(it, snap));
        let rest = if place > 0.0 { walk(place, over.unwrap_or(0.0), snap) } else { place };
        let next = snap.aimed(slot.filter(|it| *it >= 0.0).map_or(rest, |it| snap.place(it)), index, start);
        let is_apart = key == "far" && aim.part("4") != snap.facts.part("at").part("4");
        let is_cut = is_apart && !_is_held(aim.part("4"), snap) && place > last(snap);
        let tag = aim.list().get(5).filter(|it| **it == MADE.into()).into_iter();
        let pinned = |it: &Json| next.span(0, 4).iter().chain([it]).chain(tag).cloned().collect::<Vec<Json>>().into();
        row.filter(|_| !is_cut).map_or(next.clone(), pinned)
}

fn _whole([at, far]: [Json; 2], snap: &Snap) -> [Json; 2] {
        let (kind, side) = (snap.facts.part("far").part("5"), (snap.cols.len() as f64 - 1.0).max(0.0));
        let [is_row, is_col] = ["col", "row"].map(|it| kind.is_true() && *kind != it.into());
        let wide = |aim: Json, index: f64| {
                let col = snap.col(index).cloned().unwrap_or_default();
                let next = [aim.part("0").clone(), index.into(), index.into(), col, aim.part("4").clone()];
                if is_row { next.into() } else { aim }
        };
        let tall = |aim: Json, place: f64| {
                let index = aim.part("1").num().unwrap_or(0.0);
                let is_there = aim.part("0").num() == Some(place) && !is_lost(&aim, snap);
                let is_kept = is_there && _is_held(aim.part("4"), snap);
                if is_col && !is_kept { snap.aimed(place, index, index) } else { aim }
        };
        if !kind.is_true() || far == Json::Null {
                return [at, far];
        }
        let far = tall(wide(far, side), last(snap));
        [tall(wide(at, 0.0), first(snap)), [far.list(), core::slice::from_ref(kind)].concat().into()]
}

fn _popped(snap: &Snap) -> Json {
        let menu = snap.facts.part("menu");
        let [row, col] = ["row", "col"].map(|it| Some(menu.part(it)).filter(|it| **it != Json::Null));
        let slot = row.map_or(menu.part("slot").num(), |it| found(it, snap));
        let index = col.map_or(menu.part("index").num(), |it| snap.index_of(it));
        let found = slot.zip(index).filter(|_| menu.is_true());
        found.map_or(Json::Null, |it| menu.clone().with("slot", it.0).with("index", it.1))
}

pub fn laid(facts: &Json) -> Json {
        let is_calm = facts.part("moved").list().is_empty();
        let is_still = is_calm && facts.part("shown").is_true();
        let facts = &if is_calm { answered(facts) } else { facts.clone() };
        let was = Snap::of(facts);
        let held = |it| if is_still { _kept(it, &was) } else { facts.part(it).clone() };
        let ends = ["at", "far"].map(held);
        let [at, far] = if is_still { _whole(ends, &was) } else { ends };
        let menu = if is_still { _popped(&was) } else { facts.part("menu").clone() };
        let facts = &facts.clone().with("at", at.clone()).with("far", far.clone());
        let snap = Snap::of(facts);
        let lost = ["at", "far"].into_iter().find(|it| is_still && is_lost(facts.part(it), &snap)).unwrap_or("");
        let slot = slot_of(&at, &snap).filter(|_| lost != "at");
        let sel = slot.map(|it| [it.into(), at.part("1").clone()]);
        let cols = facts.part("cols").list();
        let (mut lefts, mut left) = (vec![Json::Num(0.0)], 0.0);
        let mut held: Vec<(String, Json)> = Vec::new();
        for (at, col) in cols.iter().enumerate() {
                left += _wide(facts, at, col);
                lefts.push(left.into());
        }
        for it in open(facts, "cell") {
                let key = spot(it.part("row"), it.part("col"));
                held.retain(|had| had.0 != key);
                held.push((key, Json::map([("text", it.part("text").clone()), ("marks", it.part("marks").clone())])));
        }
        let held = held.into_iter().map(|it| (it.0.into(), it.1)).collect();
        let [sel, range] =
                [sel.map(Json::from), _seen(&snap).map(|it| it.map(Json::from).into())].map(Option::unwrap_or_default);
        let made = Json::map([("lefts", lefts.into()), ("held", Json::Map(held)), ("sel", sel), ("range", range)]);
        let made = made.with("at", at).with("far", far).with("menu", menu).with("lost", lost);
        made.with("keep", facts.part("keep").clone()).with("picked", picked(&snap).map(Json::Num))
}
