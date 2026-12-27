use ai_ax_server_db_share::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;
use core::cmp::Ordering;

pub(crate) fn strings(value: &Json) -> Vec<String> {
        value.list().iter().filter_map(Json::text).map(String::from).collect()
}

pub(crate) fn is_under(name: &str, id: &str) -> bool {
        name.strip_prefix(id).is_some_and(|rest| rest.starts_with('/'))
}

pub(crate) fn changed(name: &str, at: usize, row: Option<&Json>) -> Json {
        [format!("{name}/{at}").into(), row.cloned().unwrap_or_default()].into()
}

pub(crate) fn is_of(row: &Json, id: Option<&Json>) -> bool {
        id.is_some() && row.list().first() == id
}

pub(crate) fn order(row: &Json, key: &Json) -> Ordering {
        let ([row, col, ..], [at, name]) = (row.list(), key.list()) else { return Ordering::Less };
        let [col, name] = [col, name].map(|it| it.text().unwrap_or("").bytes().map(|it| it.to_ascii_lowercase()));
        row.num().partial_cmp(&at.num()).unwrap_or(Ordering::Less).then_with(|| col.cmp(name))
}

pub(crate) fn keyed(name: &str, old: &[Json], new: &[Json]) -> Vec<Json> {
        let table = |rows: &[Json]| -> BTreeMap<String, Json> {
                rows.iter().filter_map(|it| Some((it.list().first()?.text()?.into(), it.clone()))).collect()
        };
        let [old, new] = [table(old), table(new)];
        let gone = old.keys().filter(|it| !new.contains_key(*it)).map(|it| (it, Json::Null));
        let made = new.iter().filter(|it| old.get(it.0) != Some(it.1)).map(|it| (it.0, it.1.clone()));
        gone.chain(made).map(|it| [format!("{name}/{}", it.0).into(), it.1].into()).collect()
}

pub(crate) fn placed(name: &str, old: &[Json], new: &[Json]) -> Vec<Json> {
        let is_new = |at: &usize| new.get(*at) != old.get(*at);
        (0..new.len().max(old.len())).filter(is_new).map(|at| changed(name, at, new.get(at))).collect()
}
