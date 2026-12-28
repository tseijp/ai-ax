use crate::cast::{labelled, recast, seen, swapped, swept};
use crate::mend::{fresh, settled};
use crate::refs::{cached, keys_of, state};
use crate::spot::{rowed, spots};
use crate::turned::since;
use ai_ax_server_ui_compiler_pass_plan_edit::edit;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, bare, key_path, page_path};
use alloc::vec::Vec;

const _LOST: char = '\0';

fn _renamed(draft: &mut Draft, refs: &Json, old: &Json, new: &Json) {
        let (from, to) = (old.text().unwrap_or(""), new.text().unwrap_or(""));
        let is_back = from.contains(_LOST);
        if refs.part("field").is_true() && !is_back && draft.get(&page_path(to)).is_none() {
                let op = [("type", "page.name".into()), ("page", old.clone()), ("name", new.clone())];
                _ = edit(draft, &Json::map(op));
        }
        cached(draft, refs, from, Some(to));
        spots(draft, refs, &|on, row| Some((if on == from { to } else { on }.into(), row)));
        for key in refs.part("page").list().iter().filter_map(Json::text).filter(|_| !is_back) {
                if state(draft, key) == *old {
                        draft.put(key.into(), new.clone());
                }
        }
}

fn _gone(draft: &mut Draft, refs: &Json, page: &str) {
        cached(draft, refs, page, None);
        spots(draft, refs, &|on, row| (on != page).then(|| (on.into(), row)));
        let Some(entry) = draft.get(&page_path(page)).cloned() else { return };
        for it in draft.pages(page) {
                let kid = bare(&it, &["parent"]);
                let up = entry.str("parent");
                let made = if up.is_empty() { kid } else { kid.with("parent", Json::word(up)) };
                draft.put(page_path(it.str("id")), made);
        }
        draft.cut(&page_path(page));
}

fn _named(draft: &mut Draft, refs: &Json, page: &Json, [old, new]: [&Json; 2]) {
        let on = page.text().unwrap_or("");
        for path in keys_of(draft, on).iter().map(|it| key_path(on, it)).chain([page_path(on)]) {
                let made = draft.get(&path).map(|item| recast(item, refs, [old, new]));
                made.into_iter().for_each(|it| draft.put(path.clone(), it));
        }
        for it in refs.part("col").list() {
                let now = state(draft, it.str("0"));
                match (it.get("1"), &now) {
                        (None, Json::List(all)) if all.contains(old) => {
                                draft.put(
                                        it.str("0").into(),
                                        all.iter().cloned().chain([new.clone()]).collect::<Vec<_>>().into(),
                                );
                        }
                        (Some(key), _) if state(draft, key.text().unwrap_or("")) == *page => {
                                draft.put(it.str("0").into(), swapped(&now, old, new));
                        }
                        _ => {}
                }
        }
}

fn _moved(draft: &mut Draft, [refs, back]: [&Json; 2], it: &Json, done: &[Json]) -> Option<Json> {
        match (it.str("0"), it.list()) {
                ("page", [_, old, new]) => _renamed(draft, refs, old, new),
                ("copy", [_, page, name]) => {
                        let op = [("type", "page.copy".into()), ("page", page.clone()), ("name", name.clone())];
                        _ = edit(draft, &Json::map(op));
                }
                ("lose", [_, page]) => _gone(draft, refs, page.text().unwrap_or("")),
                ("col", [_, page, old, new]) => {
                        if !back.is_true() {
                                labelled(draft, refs, page.text().unwrap_or(""), [old, new]);
                        }
                        _named(draft, refs, page, [old, new]);
                }
                ("row" | "turn", [_, page, .., Json::Num(at), Json::Num(step)]) => {
                        let slid = |row: f64| {
                                if row == *at && *step < 0.0 {
                                        0.0
                                } else if row >= *at {
                                        row + step
                                } else {
                                        row
                                }
                        };
                        rowed(draft, refs, page, &slid);
                }
                ("lost", [_, page, rows]) => {
                        let is_hit = |row: f64| rows.list().iter().any(|it| it.part("0").num() == Some(row));
                        rowed(draft, refs, page, &|row| if is_hit(row) { 0.0 } else { row });
                }
                ("tree", [_, from, to, names]) => {
                        return Some(since(draft, refs, [from, to], &[names.list(), done].concat()));
                }
                _ => {}
        }
        None
}

pub(crate) fn follow(draft: &mut Draft, op: &Json) -> Json {
        let (refs, schema, was) = (op.part("refs"), op.part("schema"), op.part("was"));
        let (moves, back) = (op.part("moves").list(), op.part("back"));
        let base = back.is_true().then(|| seen(draft));
        let each = moves.iter().enumerate();
        let mut told: Vec<Json> = each.filter_map(|(at, it)| _moved(draft, [refs, back], it, &moves[..at])).collect();
        let is_on = |it: &str| schema.list().iter().any(|row| row.str("0") == it);
        was.list().iter().map(|it| it.str("0")).filter(|it| !is_on(it)).for_each(|it| _gone(draft, refs, it));
        if *was != Json::Null {
                fresh(draft, op, was);
        }
        match &base {
                Some(base) => swept(draft, op, &mut told, base),
                None => settled(draft, refs, schema),
        }
        if told.iter().all(|it| *it == Json::Null) { Json::Null } else { told.into() }
}
