use ai_ax_share_engine_port::{Json, print};
use alloc::string::String;
use alloc::vec::Vec;

pub fn state(patch: Json, is_local: bool) -> Json {
        ["state".into(), patch, is_local.into()].into()
}

pub fn put(area: &'static str, patch: Json) -> Json {
        ["put".into(), area.into(), patch].into()
}

pub fn cut(area: &'static str, key: &'static str, at: f64, items: Json) -> Json {
        ["cut".into(), area.into(), key.into(), at.into(), items].into()
}

pub fn call(name: &Json, input: Json, reply: Json) -> Option<Json> {
        name.is_true().then(|| ["call".into(), name.clone(), input, reply].into())
}

pub fn emit(kind: &'static str, detail: Json) -> Json {
        ["emit".into(), kind.into(), detail].into()
}

pub fn kept(from: &Json, names: &[&'static str]) -> Json {
        let each = names.iter().filter_map(|it| from.get(it).map(|value| ((*it).into(), value.clone())));
        Json::Map(each.collect())
}

pub fn said(value: &Json) -> String {
        value.text().map_or_else(|| print(value), Into::into)
}

pub fn is_text(value: &Json) -> bool {
        value.text().is_some_and(|it| !it.is_empty())
}

pub fn toggled(list: &Json, item: &Json) -> Json {
        let items = list.list();
        if items.contains(item) {
                return items.iter().filter(|it| *it != item).cloned().collect::<Vec<Json>>().into();
        }
        items.iter().chain([item]).cloned().collect::<Vec<Json>>().into()
}

pub fn table(reads: &[(&'static str, &[&'static str])]) -> Json {
        let names = |list: &[&'static str]| list.iter().map(|it| Json::from(*it)).collect::<Vec<Json>>();
        Json::Map(reads.iter().map(|(kind, list)| ((*kind).into(), names(list).into())).collect())
}
