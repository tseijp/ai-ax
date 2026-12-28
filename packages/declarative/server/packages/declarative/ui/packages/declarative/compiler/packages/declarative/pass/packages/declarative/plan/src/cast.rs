use crate::mend::settled;
use crate::refs::{group, keys_of};
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, Text, Tree, bare, key_path, page_path};
use alloc::collections::BTreeMap;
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

pub(crate) fn seen(draft: &Draft) -> BTreeMap<String, Json> {
        draft.whole("pages").into_iter().filter_map(|it| Some((it.clone(), bare(draft.get(&it)?, &["seq"])))).collect()
}

// @NOTE cleanup (列の無い field や空の section の削除) で変わった path も undo log に追加する。追加しないと、redo が親の無い場所へ戻そうとして item を失う
pub(crate) fn swept(draft: &mut Draft, op: &Json, told: &mut [Json], base: &BTreeMap<String, Json>) {
        let was = seen(draft);
        settled(draft, op.part("refs"), op.part("schema"));
        let now = seen(draft);
        let Some(last) = told.last_mut() else { return };
        let mut made = if let Json::Map(all) = last { core::mem::take(all) } else { Vec::new() };
        for path in was.keys().chain(now.keys()).filter(|it| was.get(*it) != now.get(*it)) {
                let [old, new] = [base, &now].map(|side| side.get(path).cloned().unwrap_or_default());
                match made.iter_mut().find(|it| *it.0 == **path) {
                        Some(it) => it.1 = [it.1.part("0").clone(), new].into(),
                        None => made.push((Text::from(path.clone()), [old, new].into())),
                }
        }
        if !made.is_empty() {
                *last = Json::Map(made);
        }
}

// @NOTE rename は、undo する時に rename の命令が元へ戻すので、undo log には rename を適用した後の差分だけを残す
pub(crate) fn noted(log: &Json, op: &Json) -> Option<Json> {
        let (from, none) = (renamed(log.part("0"), op.part("refs"), op.part("moves").list()), Tree::new());
        let [was, now] = [&from, log.part("1")].map(|side| {
                let mut all = Draft::new(&none);
                let Json::Map(pairs) = side else { return all };
                for (path, item) in pairs.iter().filter(|it| it.1 != Json::Null) {
                        all.put((**path).into(), item.clone());
                }
                all
        });
        let of = |all: &Draft, path: &str| all.get(path).map_or(Json::Null, |it| Json::clone(it));
        let mut paths = was.whole("pages");
        paths.extend(now.whole("pages"));
        let pairs =
                paths.into_iter().map(|it| (of(&was, &it), of(&now, &it), Text::from(it))).filter(|it| it.0 != it.1);
        let (from, to): (Vec<_>, Vec<_>) = pairs.map(|(old, new, path)| ((path.clone(), old), (path, new))).unzip();
        (!to.is_empty()).then(|| [Json::Map(from), Json::Map(to)].into())
}
