use ai_ax_client_db_share_compiler_share::{FAR, Json, MADE, NEW, Snap, WAIT};
use alloc::string::String;
use alloc::vec::Vec;

const _SEPS: [char; 5] = [',', '、', '，', '،', '\\'];

pub(crate) const WIDTH: f64 = 4.0;

type Land = (f64, Option<f64>);

pub fn to_plain(text: String, kind: &str) -> String {
        let items = text.strip_prefix("[\"").and_then(|it| it.strip_suffix("\"]")).map(|it| it.replace("\",\"", "\n"));
        let is_plain = |it: &String| kind == "multi" && !it.contains(_SEPS) && !it.starts_with('[');
        items.filter(is_plain).map_or(text, |it| it.replace('\n', ", "))
}

pub(crate) fn found(row: &Json, snap: &Snap) -> Option<f64> {
        snap.rows.iter().position(|it| it.part("0") == row).map(|it| it as f64)
}

pub(crate) fn lefts(snap: &Snap) -> Vec<f64> {
        snap.facts.part("lefts").list().iter().filter_map(Json::num).collect()
}

pub(crate) fn left(index: f64, wide: f64, snap: &Snap) -> f64 {
        let (mut ends, left, at) = (lefts(snap), snap.num("left"), index as usize);
        ends.push(ends.last().unwrap_or(&0.0) + WIDTH);
        if index < 0.0 || at + 1 >= ends.len() {
                return left;
        }
        let end = ends[at + 1].max(ends[at] + wide);
        if ends[at] < left { ends[at] } else { left.max((end - snap.num("wide")).min(ends[at])) }
}

pub(crate) fn first(snap: &Snap) -> f64 {
        if snap.is_flat() { snap.num("first").max(1.0) } else { 0.0 }
}

pub(crate) fn last(snap: &Snap) -> f64 {
        snap.num("last").max(first(snap))
}

fn _known(snap: &Snap) -> [Vec<f64>; 2] {
        let nums = |all: &[Json]| all.iter().rev().filter_map(Json::num).collect::<Vec<f64>>();
        let rows = snap.rows.iter().filter_map(|it| it.part("0").num());
        let above = nums(snap.facts.part("above").list());
        [above.into_iter().chain(rows).collect(), nums(snap.facts.part("tail").list())]
}

fn _near(place: f64, snap: &Snap) -> Option<Vec<f64>> {
        let is_in = |ids: &Vec<f64>| ids.first() <= Some(&place) && ids.last() >= Some(&place);
        _known(snap).into_iter().find(|it| !it.is_empty() && is_in(it))
}

pub(crate) fn is_known(place: f64, snap: &Snap) -> bool {
        !snap.is_flat() || _near(place, snap).is_some()
}

pub(crate) fn picked(snap: &Snap) -> [f64; 2] {
        let Some([(from, left), (to, right)]) = snap.range() else { return [1.0, 1.0] };
        let is_end = |it: &&Json| it.part("0").num() == Some(from) || it.part("0").num() == Some(to);
        let is_near = snap.rows.iter().filter(is_end).count() == 2;
        let tall = if is_near { snap.slot(to) - snap.slot(from) } else { to - from };
        [if snap.is_flat() { tall.max(0.0) + 1.0 } else { 1.0 }, right - left + 1.0]
}

pub(crate) fn opening(dy: f64, snap: &Snap) -> Option<&'static str> {
        let (at, edit) = (snap.facts.part("at"), snap.facts.part("edit"));
        if !snap.is_open() {
                let is_last = snap.at().is_some_and(|it| it.0 >= first(snap) && it.0 == snap.num("last"));
                return ((is_last || at.str("5") == MADE) && dy == 1.0).then_some(NEW);
        }
        let is_made = at.str("5") == WAIT || (edit.str("over") == NEW && edit.part("text").is_true());
        (dy >= 0.0).then_some(if is_made && dy == 0.0 { WAIT } else { NEW })
}

pub(crate) fn below(snap: &Snap) -> f64 {
        snap.num(snap.key()).max(walk(last(snap), 2.0 - snap.num("tall"), snap))
}

fn _reached(place: f64, by: f64, snap: &Snap) -> f64 {
        let place = place.max(first(snap));
        let hit = |ids: Vec<f64>| {
                let most = ids.len() as f64 - 1.0;
                let to = ids.iter().position(|it| *it >= place)? as f64 + by;
                Some(ids[to.min(most).max(0.0) as usize] + to.min(0.0) + (to - most).max(0.0))
        };
        let found = snap.is_flat().then_some(place).and_then(|it| _near(it, snap)).and_then(hit);
        found.unwrap_or(place + by)
}

pub(crate) fn walk(place: f64, by: f64, snap: &Snap) -> f64 {
        _reached(place, by, snap).min(last(snap)).max(first(snap))
}

pub(crate) fn is_past(place: f64, by: f64, snap: &Snap) -> bool {
        snap.is_flat() && _reached(place, by, snap) > last(snap)
}

pub(crate) fn seen_from(place: f64, from: f64, tall: f64, snap: &Snap) -> f64 {
        let tall = snap.num("tall") - tall;
        if place < from {
                place
        } else if place > walk(from, tall, snap) {
                walk(place, -tall, snap)
        } else {
                from
        }
}

pub(crate) fn landed(place: f64, dy: f64, is_reach: bool, snap: &Snap) -> Land {
        let from = snap.num(snap.key());
        let is_head = place < 0.0 && dy.abs() < FAR;
        if is_head && dy <= 0.0 {
                return (place, None);
        }
        let next = if is_head { walk(from, dy - 1.0, snap) } else { walk(place, dy, snap) };
        if dy == -1.0 && next == place && !is_reach && from <= next {
                return (-1.0, None);
        }
        let most = walk(last(snap), 1.0 - snap.num("tall"), snap).max(from);
        let paged = if dy.abs() > 1.0 { walk(from, dy, snap).min(most) } else { from };
        (next, Some(seen_from(next, paged, 1.0, snap)).filter(|it| *it != from))
}
