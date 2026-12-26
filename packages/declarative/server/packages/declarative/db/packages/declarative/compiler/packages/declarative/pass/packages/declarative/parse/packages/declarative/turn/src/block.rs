use crate::back::{Back, Made};
use ai_ax_server_db_compiler_pass_parse_share::{Json, Page, Scope, listed, page, seen};
use ai_ax_server_db_compiler_pass_parse_turn_edit::{
        away, block_put, block_seen, lasting, rows_fitted, rows_gone, rows_whole,
};
use alloc::collections::BTreeSet;
use alloc::vec::Vec;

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

fn _within(side: &Json, is_own: &dyn Fn(&str) -> bool) -> [Json; 4] {
        let (all, is_own) = (side.part("0").list(), |it: &Json| is_own(it.text().unwrap_or("")));
        let spots: Vec<usize> = (0..all.len()).filter(|at| is_own(&all[*at])).collect();
        let cell = |row: &Json, at: usize| row.list().get(at).cloned().unwrap_or_default();
        let row = |it: &Json| [cell(it, 0)].into_iter().chain(spots.iter().map(|at| cell(it, at + 1))).collect();
        let rows = side.part("1").list().iter().map(|it| Json::List(row(it))).collect::<Vec<Json>>();
        let is_on = |it: &&Json| is_own(it.part("1"));
        let held = |at: &str| side.part(at).list().iter().filter(is_on).cloned().collect::<Vec<Json>>();
        let [marks, styles] = ["2", "3"].map(held);
        let names: Vec<Json> = spots.iter().map(|at| all[*at].clone()).collect();
        [names.into(), rows.into(), marks.into(), styles.into()]
}

pub(crate) fn plain(page: &Page, side: &Json) -> [Json; 4] {
        let own = lasting(page);
        _within(side, &|it| own.iter().any(|on| it == on))
}

pub(crate) fn block(key: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let on = page(scope, key.str("1"))?;
        let [from, to] = [from, to].map(|it| Json::from(_within(it, &|name| name.is_empty() || on.col(name).is_ok())));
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
