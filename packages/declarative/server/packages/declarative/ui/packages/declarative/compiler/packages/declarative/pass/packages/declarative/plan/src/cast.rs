use crate::refs::{group, keys_of};
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, Text, key_path, page_path};
use alloc::string::String;
use alloc::vec::Vec;

const _LOST: char = '\0';

fn _size(text: &Json) -> Json {
        (text.text().unwrap_or("").encode_utf16().count() as f64).into()
}

fn _stretched(marks: &Json, old: &Json, new: &Json) -> Json {
        let fit = |at: usize, it: &Json| if at == 1 && *it == _size(old) { _size(new) } else { it.clone() };
        let one = |mark: &Json| mark.list().iter().enumerate().map(|(at, it)| fit(at, it)).collect::<Vec<_>>().into();
        marks.list().iter().map(one).collect::<Vec<Json>>().into()
}

pub(crate) fn labelled(draft: &mut Draft, refs: &Json, on: &str, [old, new]: [&Json; 2]) {
        let (name, keys) = (refs.str("label"), keys_of(draft, on));
        let has = |key: &str, field: &str| draft.get(&key_path(on, key)).is_some_and(|it| it.part(field) == old);
        let is_field = |key: &str| refs.part("field").list().iter().filter_map(Json::text).any(|it| has(key, it));
        let groups: Vec<&str> = keys.iter().filter(|it| is_field(it)).filter_map(|it| group(it)).collect();
        let is_near = |key: &str| group(key).is_some_and(|it| groups.contains(&it));
        let hits: Vec<_> = keys.iter().filter(|it| !name.is_empty() && is_near(it) && has(it, name)).collect();
        for path in hits.into_iter().map(|it| key_path(on, it)) {
                let Some(item) = draft.get(&path).map(|it| Json::clone(it)) else { continue };
                let marks = item.get("marks").map(|it| _stretched(it, old, new));
                let made = item.with(String::from(name), new.clone());
                draft.put(path, marks.into_iter().fold(made, |made, it| made.with("marks", it)));
        }
}

pub(crate) fn swapped(value: &Json, old: &Json, new: &Json) -> Json {
        match value {
                Json::List(all) => Json::List(all.iter().map(|it| swapped(it, old, new)).collect()),
                Json::Map(all) => Json::Map(all.iter().map(|(key, it)| (key.clone(), swapped(it, old, new))).collect()),
                it if it == old => new.clone(),
                it => it.clone(),
        }
}

pub(crate) fn recast(item: &Json, refs: &Json, [old, new]: [&Json; 2]) -> Json {
        let known = refs.part("field").list().iter().filter_map(Json::text).chain(["form"]);
        let keys = known.filter(|it| item.get(it).is_some());
        keys.fold(item.clone(), |made, key| made.with(String::from(key), swapped(item.part(key), old, new)))
}

fn _paged((path, item): (Text, Json), [old, new]: [&Json; 2]) -> (Text, Json) {
        let [from, to] = [old, new].map(|it| page_path(it.text().unwrap_or("")));
        let is_kid = item.part("parent") == old;
        let item = if is_kid { item.with("parent", new.clone()) } else { item };
        match path.strip_prefix(&*from) {
                Some("") if item == Json::Null => (to.into(), item),
                Some("") => (to.into(), item.with("id", new.clone()).with("name", new.clone())),
                Some(rest) if rest.starts_with('/') => ([&to, rest].concat().into(), item),
                _ => (path, item),
        }
}

pub(crate) fn cast(pair: (Text, Json), refs: &Json, by: &Json) -> (Text, Json) {
        if by.list().iter().any(|it| it.text().is_some_and(|it| it.contains(_LOST))) {
                return pair;
        }
        match (by.str("0"), by.list()) {
                ("page", [_, old, new]) => _paged(pair, [old, new]),
                ("col", [_, Json::Text(on), old, new]) if pair.0.split('/').nth(1) == Some(on) => {
                        let made = recast(&pair.1, refs, [old, new]);
                        (pair.0, made)
                }
                _ => pair,
        }
}

pub(crate) fn back(by: &Json) -> Json {
        let mut all = by.list().to_vec();
        let end = all.len();
        all.swap(end - 2, end - 1);
        all.into()
}

pub(crate) fn renamed(side: &Json, refs: &Json, names: &[Json]) -> Json {
        let Json::Map(all) = side else { return Json::Null };
        Json::Map(all.iter().cloned().map(|it| names.iter().fold(it, |it, by| cast(it, refs, by))).collect())
}
