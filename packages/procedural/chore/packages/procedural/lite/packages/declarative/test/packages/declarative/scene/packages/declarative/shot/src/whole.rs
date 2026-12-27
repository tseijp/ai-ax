use crate::fact::{Facts, dates};
use ai_ax_share_engine_port::Json;
use alloc::collections::BTreeSet;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _NEAR: usize = 12;

pub(crate) fn num(value: &Json) -> String {
        value.num().map_or_else(String::new, |it| format!("{it}"))
}

pub(crate) fn is_in(facts: &Facts, page: &str, at: usize, name: &str) -> bool {
        let is_like = |key: &[String], at: usize, it: &str| key.get(at).is_some_and(|to| to.eq_ignore_ascii_case(it));
        let is_firm = |key: &[String]| key[0] != "meta" && key.get(4).is_none_or(|it| it != "at");
        facts.keys().any(|key| is_firm(key) && is_like(key, 1, page) && is_like(key, at, name))
}

pub(crate) fn is_cell(facts: &Facts, [page, row, col]: [&str; 3], text: &Json) -> bool {
        facts.get(&["cell", page, row, col].map(String::from).to_vec())
                .is_none_or(|it| it == text || (*it == Json::Null && text.text() == Some("")))
}

pub(crate) fn is_line(facts: &Facts, [page, row]: [&str; 2], [cols, line]: [&Json; 2]) -> bool {
        let mut cells = cols.list().iter().zip(line.list());
        cells.all(|(col, text)| is_cell(facts, [page, row, col.text().unwrap_or("")], text))
}

fn _is_hit(facts: &Facts, on: [&str; 2], view: &Json) -> bool {
        let text = |it: &Json| it.text().unwrap_or("").to_ascii_lowercase();
        let (equal, find) = (view.part("equal"), text(view.part("search")));
        let is_like = |name: &str, it: &Json| match equal.part("0").text() {
                Some(on) => on == name && it.text().unwrap_or("") == equal.str("1"),
                None => text(it).contains(&find),
        };
        facts.iter().any(|it| it.0[0] == "cell" && it.0[1..3] == on && is_like(&it.0[3], it.1))
}

fn _count(facts: &Facts, page: &str) -> f64 {
        facts.get(&["count", page, "", ""].map(String::from).to_vec()).and_then(Json::num).unwrap_or(0.0)
}

fn _is_sorted(facts: &Facts, page: &str, view: &Json) -> bool {
        let by = ["col", page, "0", view.str("by")].map(String::from).to_vec();
        view.part("desc").is_true() || facts.contains_key(&by)
}

pub fn is_aimed(op: &Json) -> bool {
        let is_set = |it: &&str| op.part("view").part(it).is_true();
        *op.part("row") != Json::Null || ["to", "top", "equal", "search"].iter().any(is_set)
}

pub(crate) fn is_whole(facts: &Facts, op: &Json, reply: &[Json]) -> bool {
        let (page, view) = (op.str("page"), op.part("view"));
        let ids: BTreeSet<String> = reply.iter().map(|it| num(it.part("0"))).collect();
        if *op.part("row") != Json::Null {
                let rows = if op.part("row").num().is_some() {
                        core::slice::from_ref(op.part("row"))
                } else {
                        op.part("row").list()
                };
                return rows.iter().map(num).filter(|it| is_in(facts, page, 2, it)).all(|it| ids.contains(&it));
        }
        if ["equal", "search"].iter().any(|it| view.part(it).is_true()) {
                let mut rows = facts.keys().filter(|it| it[0] == "cell" && it[1] == page).map(|it| &it[2]);
                let is_dated = dates(facts).iter().any(|it| it[0] == page);
                return rows.all(|it| match _is_hit(facts, [page, it], view) {
                        true => ids.contains(it),
                        false => is_dated || !ids.contains(it),
                });
        }
        let is_sorted = _is_sorted(facts, page, view);
        let at = |key: &str, rest: f64| view.part(key).num().unwrap_or(rest);
        let [from, skip] = if is_sorted { [at("skip", 0.0), 0.0] } else { [at("top", 0.0), at("skip", 0.0)] };
        let to = at("to", f64::MAX);
        let is_near = |it: f64| it >= from && it <= to;
        let nums = || reply.iter().filter_map(|it| it.part("0").num());
        let known: BTreeSet<&String> =
                facts.keys().filter(|it| it[0] == "cell" && it[1] == page).map(|it| &it[2]).collect();
        let near = known.into_iter().filter_map(|it| it.parse().ok()).filter(|it| is_near(*it)).count();
        let all = _count(facts, page);
        let wide = (to - from + 1.0).min(all - from).max(0.0) as usize;
        if is_sorted { nums().count() == wide } else { nums().all(is_near) && nums().count() + skip as usize >= near }
}

pub(crate) fn is_down(op: &Json, reply: &[Json], [before, after]: [&Facts; 2]) -> bool {
        let (page, view) = (op.str("page"), op.part("view"));
        let is_own = |it: &str| op.part("cols").list().iter().any(|on| on.text() == Some(it));
        let line = |facts: &Facts, row: f64| {
                let row = format!("{row}");
                let mine = facts
                        .iter()
                        .filter(|it| it.0[0] != "meta" && it.0[1] == page && it.0[2] == row && is_own(&it.0[3]));
                mine.map(|it| ([&it.0[..1], &it.0[3..]].concat(), it.1.clone())).collect::<Facts>()
        };
        let at = |key: &str| view.part(key).num().unwrap_or(0.0);
        let own = before.keys().filter(|it| it[0] == "cell" && it[1] == page).filter_map(|it| it[2].parse().ok());
        let rows: BTreeSet<u32> = own.collect();
        let ids: Vec<f64> = reply.iter().filter_map(|it| it.part("0").num()).collect();
        let is_same = |top: f64| ids.iter().take(_NEAR).all(|it| line(after, *it) == line(before, top));
        if _count(before, page) > rows.len() as f64 {
                return true;
        }
        let mut rows = rows.into_iter().map(f64::from);
        if _is_sorted(before, page, view) {
                return ids.is_empty() || rows.any(|it| !ids.contains(&it) && is_same(it));
        }
        let mut near = rows.filter(|it| *it >= at("top")).skip(at("skip") as usize);
        let top = near.next();
        near.filter(|it| *it <= at("to")).eq(ids.iter().copied()) && top.is_none_or(is_same)
}

pub(crate) fn is_poured(op: &Json, [before, after]: [&Facts; 2]) -> bool {
        let is_own = |it: &&Vec<String>| it[0] == "count" && it[1].eq_ignore_ascii_case(op.str("page"));
        let (page, lines) = (after.keys().find(is_own).map_or("", |it| &it[1]), op.part("rows").list());
        let ids = |facts: &Facts| {
                let own =
                        facts.keys().filter(|it| it[0] == "cell" && it[1] == page).filter_map(|it| it[2].parse().ok());
                own.collect::<BTreeSet<u32>>()
        };
        let (was, now) = (ids(before), ids(after));
        let is_same = |(id, line): (&u32, &Json)| is_line(after, [page, &format!("{id}")], [op.part("names"), line]);
        let is_all = _count(after, page) - _count(before, page) == lines.len() as f64;
        is_all && now.iter().rev().filter(|it| !was.contains(it)).zip(lines.iter().rev()).all(is_same)
}
