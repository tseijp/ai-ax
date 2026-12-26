use crate::label::labelled;
use crate::mend::{fresh, settled};
use crate::refs::{cached, keys_of, state};
use crate::spot::spots;
use crate::turned::turned;
use ai_ax_server_ui_compiler_pass_plan_page::paged;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, bare, key_path, page_path};
use alloc::string::String;
use alloc::vec::Vec;

const _LOST: char = '\0';

fn _swapped(value: &Json, old: &Json, new: &Json) -> Json {
        match value {
                Json::List(all) => Json::List(all.iter().map(|it| _swapped(it, old, new)).collect()),
                it if it == old => new.clone(),
                it => it.clone(),
        }
}

fn _renamed(draft: &mut Draft, refs: &Json, old: &Json, new: &Json) {
        let (from, to) = (old.text().unwrap_or(""), new.text().unwrap_or(""));
        let is_back = from.contains(_LOST);
        if refs.part("field").is_true() && !is_back && draft.get(&page_path(to)).is_none() {
                let op = [("type", "page.name".into()), ("page", old.clone()), ("name", new.clone())];
                _ = paged(draft, &Json::map(op));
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
        labelled(draft, refs, on, [old, new]);
        for path in keys_of(draft, on).iter().map(|it| key_path(on, it)) {
                let Some(item) = draft.get(&path).map(|it| Json::clone(it)) else { continue };
                let keys = refs.part("field").list().iter().filter_map(Json::text).filter(|it| item.get(it).is_some());
                let made = keys.fold(item.clone(), |made, key| {
                        made.with(String::from(key), _swapped(item.part(key), old, new))
                });
                draft.put(path, made);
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
                                draft.put(it.str("0").into(), _swapped(&now, old, new));
                        }
                        _ => {}
                }
        }
}

fn _rowed(draft: &mut Draft, refs: &Json, page: &Json, change: &dyn Fn(f64) -> f64) {
        for it in refs.part("row").list().iter().filter(|it| state(draft, it.str("1")) == *page).collect::<Vec<_>>() {
                let now = state(draft, it.str("0")).num().unwrap_or(0.0);
                if now > 0.0 && change(now) != now {
                        draft.put(it.str("0").into(), change(now).into());
                }
        }
        let slid = |on: &str, row: f64| if page.text() == Some(on) { change(row) } else { row };
        spots(draft, refs, &|on, row| Some((on.into(), slid(on, row))).filter(|it| it.1 > 0.0));
}

fn _moved(draft: &mut Draft, refs: &Json, it: &Json) -> Option<Json> {
        match (it.str("0"), it.list()) {
                ("page", [_, old, new]) => _renamed(draft, refs, old, new),
                ("copy", [_, page, name]) => {
                        let op = [("type", "page.copy".into()), ("page", page.clone()), ("name", name.clone())];
                        _ = paged(draft, &Json::map(op));
                }
                ("lose", [_, page]) => _gone(draft, refs, page.text().unwrap_or("")),
                ("col", [_, page, old, new]) => _named(draft, refs, page, [old, new]),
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
                        _rowed(draft, refs, page, &slid);
                }
                ("lost", [_, page, rows]) => {
                        let is_hit = |row: f64| rows.list().iter().any(|it| it.part("0").num() == Some(row));
                        _rowed(draft, refs, page, &|row| if is_hit(row) { 0.0 } else { row });
                }
                ("tree", [_, from, to]) => return Some(turned(draft, from, to)),
                _ => {}
        }
        None
}

pub(crate) fn follow(draft: &mut Draft, op: &Json) -> Json {
        let (refs, schema, was) = (op.part("refs"), op.part("schema"), op.part("was"));
        let told: Vec<Json> = op.part("moves").list().iter().filter_map(|it| _moved(draft, refs, it)).collect();
        let is_on = |it: &str| schema.list().iter().any(|row| row.str("0") == it);
        was.list().iter().map(|it| it.str("0")).filter(|it| !is_on(it)).for_each(|it| _gone(draft, refs, it));
        if *was != Json::Null {
                fresh(draft, refs, schema, [was, op.part("moves")]);
        }
        settled(draft, refs, schema);
        if told.iter().all(|it| *it == Json::Null) { Json::Null } else { told.into() }
}
