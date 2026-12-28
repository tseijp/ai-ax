use crate::back::{Back, Made};
use ai_ax_server_db_compiler_pass_parse_share::{Json, Page, Scope, listed, page, seen};
use ai_ax_server_db_compiler_pass_parse_turn_edit::{
        away, block_put, block_seen, lasting, rows_fitted, rows_gone, rows_whole,
};
use alloc::collections::BTreeSet;
use alloc::vec::Vec;
use core::cmp::Ordering;

fn _id(row: &Json) -> u64 {
        row.part("0").num().unwrap_or(0.0).to_bits()
}

fn _ids(rows: &[Json]) -> BTreeSet<u64> {
        rows.iter().map(_id).collect()
}

fn _more(side: &Json, other: &Json) -> Vec<Json> {
        let ids = _ids(other.list());
        side.list().iter().filter(|it| !ids.contains(&_id(it))).cloned().collect()
}

fn _within(side: &Json, is_own: &dyn Fn(&str) -> bool, is_live: &dyn Fn(&Json) -> bool) -> [Json; 4] {
        let (all, is_own) = (side.part("0").list(), |it: &Json| is_own(it.text().unwrap_or("")));
        let spots: Vec<usize> = (0..all.len()).filter(|at| is_own(&all[*at])).collect();
        let cell = |row: &Json, at: usize| row.list().get(at).cloned().unwrap_or_default();
        let row = |it: &Json| [cell(it, 0)].into_iter().chain(spots.iter().map(|at| cell(it, at + 1))).collect();
        let rows = side
                .part("1")
                .list()
                .iter()
                .filter(|it| is_live(it))
                .map(|it| Json::List(row(it)))
                .collect::<Vec<Json>>();
        let is_on = |it: &&Json| is_own(it.part("1")) && is_live(it);
        let held = |at: &str| side.part(at).list().iter().filter(is_on).cloned().collect::<Vec<Json>>();
        let [marks, styles] = ["2", "3"].map(held);
        let names: Vec<Json> = spots.iter().map(|at| all[*at].clone()).collect();
        [names.into(), rows.into(), marks.into(), styles.into()]
}

pub(crate) fn plain(page: &Page, side: &Json) -> [Json; 4] {
        let own = lasting(page);
        _within(side, &|it| own.iter().any(|on| it == on), &|_| true)
}

fn _spot(mark: &Json) -> (f64, &str, f64, &str) {
        (mark.part("0").num().unwrap_or(0.0), mark.str("1"), mark.part("2").num().unwrap_or(0.0), mark.str("4"))
}

fn _worn([mut was, mut now]: [&[Json]; 2]) -> Vec<&Json> {
        let mut all = Vec::new();
        while let ([old, ..], [new, ..]) = (was, now) {
                let by = _spot(old).partial_cmp(&_spot(new));
                if old != new {
                        all.push(if by == Some(Ordering::Greater) { new } else { old });
                }
                was = &was[usize::from(by != Some(Ordering::Greater))..];
                now = &now[usize::from(by != Some(Ordering::Less))..];
        }
        all.extend(was.iter().chain(now));
        all
}

// @NOTE write しても値が変わらなかった行と列は、照合と書き戻しの対象から外す。他の client が後で変更していても undo を reject せず、他の client の値も戻さない
fn _changed([from, to]: [Json; 2]) -> [Json; 2] {
        let (names, sides) = (from.part("0").list(), ["1", "2"].map(|at| [&from, &to].map(|it| it.part(at).list())));
        let [[was, now], marks] = sides;
        let mut spots: Vec<(u64, usize)> = Vec::new();
        for (old, new) in was.iter().zip(now) {
                let cells = (0..names.len()).filter(|at| old.list().get(at + 1) != new.list().get(at + 1));
                spots.extend(cells.map(|at| (_id(old), at)));
        }
        let place = |name: &str| names.iter().position(|on| on.text() == Some(name)).unwrap_or(0);
        spots.extend(_worn(marks).into_iter().map(|it| (_id(it), place(it.str("1")))));
        let is_paired = was.len() == now.len() && was.iter().zip(now).all(|it| _id(it.0) == _id(it.1));
        let (ids, cols): (BTreeSet<u64>, BTreeSet<u64>) = spots.iter().map(|it| (it.0, it.1 as u64)).unzip();
        if !is_paired || ids.is_empty() {
                return [from, to];
        }
        let is_own = |name: &str| cols.contains(&(place(name) as u64));
        [&from, &to].map(|it| _within(it, &is_own, &|row| ids.contains(&_id(row))).into())
}

pub(crate) fn block(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let on = page(scope, key.str("1"))?;
        let is_live = |name: &str| name.is_empty() || on.col(name).is_ok();
        let [from, to] = [from, to].map(|it| Json::from(_within(it, &is_live, &|_| true)));
        let [from, to] = _changed([from, to]);
        let [names, rows, marks, styles] = ["0", "1", "2", "3"].map(|it| to.part(it));
        let [lost, back] = [_more(from.part("1"), rows), _more(rows, from.part("1"))];
        let ids = _ids(&lost);
        let is_lost = |it: &&Json| ids.contains(&_id(it));
        let [held, kept] =
                ["2", "3"].map(|at| from.part(at).list().iter().filter(is_lost).cloned().collect::<Vec<Json>>());
        let own = [rows_fitted(on, names.list(), &lost), held.into(), kept.into()];
        let [lost, back] =
                [lost, back].map(|it| it.iter().map(|it| [it.part("0").clone()].into()).collect::<Vec<Json>>());
        let whole = rows_whole(3, on, &lasting(on), &[&lost[..], &back[..]].concat().into());
        let gone = if lost.is_empty() { Vec::new() } else { rows_gone(&on.name, &lost.clone().into()) };
        let moved = [(lost, false), (back, true)].into_iter().filter(|it| !it.0.is_empty());
        let moved = moved.map(|it| away(&on.name, it.0, it.1)).collect();
        let [plain, was @ .., _] = plain(on, &from);
        Ok(Back {
                reads: listed([block_seen(1, &on.name, plain.list(), from.part("1")).into(), whole.into()]),
                now: ["1", "2", "3", "4", "5"].map(seen).into(),
                from: [&was[..], &own].concat().into(),
                then: listed([gone, block_put(&on.name, [names, rows, marks, styles]), moved]),
        })
}
