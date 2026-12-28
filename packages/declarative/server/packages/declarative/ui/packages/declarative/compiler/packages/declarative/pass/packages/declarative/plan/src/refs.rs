use ai_ax_server_ui_compiler_pass_plan_edit::edit;
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, bare, key_path, page_path};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn state(draft: &Draft, key: &str) -> Json {
        draft.get(key).map_or(Json::Null, |it| Json::clone(it))
}

pub(crate) fn cached(draft: &mut Draft, refs: &Json, old: &str, new: Option<&str>) {
        for head in refs.part("copies").list().iter().filter_map(Json::text) {
                draft.shift(format!("{head}{old}"), new.map(|it| format!("{head}{it}")));
        }
}

pub(crate) fn cols_of(schema: &Json, page: &str) -> Vec<Json> {
        let mine = schema.list().iter().filter(|it| page.is_empty() || it.str("0") == page);
        mine.map(|it| it.part("1").clone()).filter(|it| *it != Json::Null).collect()
}

pub(crate) fn keys_of(draft: &Draft, page: &str) -> Vec<String> {
        let head = format!("{}/sections/", page_path(page));
        let short = |it: &String| {
                let parts: Vec<&str> = it.strip_prefix(&*head)?.split('/').step_by(2).collect();
                (parts.len() > 1).then(|| parts.join(":"))
        };
        draft.whole(&page_path(page)).iter().filter_map(short).collect()
}

pub(crate) fn group(key: &str) -> Option<&str> {
        key.rsplit_once(':').map(|it| it.0).filter(|it| it.contains(':'))
}

fn _beside(draft: &Draft, refs: &Json, on: &str, key: &str, name: &Json) -> Option<String> {
        let (own, label) = (group(key)?, refs.str("label"));
        let is_label = |it: &String| draft.get(&key_path(on, it)).is_some_and(|it| it.part(label) == name);
        keys_of(draft, on).into_iter().find(|it| !label.is_empty() && group(it) == Some(own) && is_label(it))
}

fn _kept(value: &Json, cols: &[Json]) -> Json {
        match value {
                Json::List(all) => Json::List(all.iter().filter(|it| cols.contains(it)).cloned().collect()),
                Json::Map(all) => Json::Map(all.iter().filter(|it| cols.contains(&it.1)).cloned().collect()),
                Json::Text(_) if !cols.contains(value) && value.is_true() => Json::Null,
                _ => value.clone(),
        }
}

pub(crate) fn lacking(item: &Json, fields: &Json, cols: &[Json]) -> Option<String> {
        let of = |it: &Json| if let Json::List(all) = it { all.clone() } else { [it.clone()].into() };
        let named = fields.list().iter().flat_map(|it| of(item.part(it.text().unwrap_or(""))));
        let lack = named.filter(Json::is_true).find(|it| !cols.contains(it));
        let kids = || item.part("items").list().iter().find_map(|it| lacking(it, fields, cols));
        lack.map(|it| it.text().unwrap_or("").into()).or_else(kids)
}

fn _mended(draft: &mut Draft, page: &str, key: &str, refs: &Json, cols: &[Json]) {
        let path = key_path(page, key);
        let Some(item) = draft.get(&path).map(|it| Json::clone(it)) else { return };
        let (fields, mut made) = (refs.part("field").list(), item.clone());
        for field in fields.iter().filter_map(Json::text) {
                let kept = _kept(item.part(field), cols);
                if kept == *item.part(field) {
                        continue;
                }
                if field == fields[0].text().unwrap_or("") {
                        let id = _beside(draft, refs, page, key, item.part(field)).unwrap_or(key.into());
                        let op = [("type", "item.del".into()), ("page", Json::word(page)), ("id", id.into())];
                        edit(draft, &Json::map(op));
                        return;
                }
                made = if kept == Json::Null { bare(&made, &[field]) } else { made.with(String::from(field), kept) };
        }
        if made != item {
                draft.put(path, made);
        }
}

pub(crate) fn fields(draft: &mut Draft, page: &str, refs: &Json, schema: &Json) {
        let (cols, mut count) = (cols_of(schema, page), usize::MAX);
        let mut keys = keys_of(draft, page);
        while keys.len() < count {
                count = keys.len();
                keys.iter().rev().for_each(|it| _mended(draft, page, it, refs, &cols));
                keys = keys_of(draft, page);
        }
        let entry = draft.get(&page_path(page)).map(|it| Json::clone(it)).filter(|it| it.part("form").is_true());
        if let Some(entry) = entry.filter(|it| _kept(it.part("form"), &cols) != *it.part("form")) {
                draft.put(page_path(page), entry.clone().with("form", _kept(entry.part("form"), &cols)));
        }
}

fn _is_live(draft: &Draft, pages: &[Json], key: &str) -> bool {
        pages.iter().any(|it| draft.get(&key_path(it.text().unwrap_or(""), key)).is_some())
}

pub(crate) fn states(draft: &mut Draft, refs: &Json, schema: &Json) {
        let is_page = |it: &Json| schema.list().iter().any(|row| row.get("0") == Some(it));
        for (at, key) in refs.part("page").list().iter().filter_map(Json::text).enumerate() {
                let first = schema.list().first().filter(|_| at == 0).map_or("".into(), |it| it.part("0").clone());
                let now = state(draft, key);
                if now.is_true() && !is_page(&now) {
                        draft.put(key.into(), first);
                }
        }
        for it in refs.part("row").list().iter().filter(|it| !is_page(&state(draft, it.str("1")))).collect::<Vec<_>>() {
                if state(draft, it.str("0")).is_true() {
                        draft.put(it.str("0").into(), 0.0.into());
                }
        }
        for it in refs.part("col").list() {
                let (key, page) = (it.str("0"), state(draft, it.str("1")));
                let (now, cols) = (state(draft, key), cols_of(schema, page.text().unwrap_or("")));
                let kept = _kept(&now, &cols);
                if kept != now {
                        draft.put(key.into(), if kept == Json::Null { "".into() } else { kept });
                }
        }
        for it in refs.part("item").list() {
                let (key, pages) = (it.str("0"), it.span(1, usize::MAX));
                let pages: Vec<Json> = pages.iter().map(|it| state(draft, it.text().unwrap_or(""))).collect();
                let now = state(draft, key);
                if now.is_true() && !_is_live(draft, &pages, now.text().unwrap_or("")) {
                        draft.put(key.into(), "".into());
                }
        }
}
