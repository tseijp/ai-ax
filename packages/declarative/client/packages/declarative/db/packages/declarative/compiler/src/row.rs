use ai_ax_client_share::{Json, kept};
use alloc::vec::Vec;

pub(crate) fn state<const N: usize>(patch: [(&'static str, Json); N]) -> Json {
        ["state".into(), Json::map(patch)].into()
}

pub(crate) fn told(op: Json, key: &'static str, value: Json) -> Json {
        let key = if key.is_empty() { Json::Null } else { key.into() };
        ["send".into(), op, key, value].into()
}

pub(crate) fn send<const N: usize>(kind: &'static str, items: [(&'static str, Json); N]) -> Json {
        let op = items.into_iter().fold(Json::map([("type", kind.into())]), |op, it| op.with(it.0, it.1));
        told(op, "", Json::Null)
}

pub(crate) fn clip(text: Json) -> Json {
        ["clip".into(), text].into()
}

pub(crate) fn idle() -> [(&'static str, Json); 3] {
        ["sel", "edit", "menu"].map(|it| (it, Json::Null))
}

pub(crate) fn rested<const N: usize>(patch: [(&'static str, Json); N]) -> Json {
        let all = patch.into_iter().chain(idle()).map(|it| (it.0.into(), it.1));
        ["state".into(), Json::Map(all.collect())].into()
}

pub(crate) fn fresh(page: Json) -> Json {
        let top = [("page", page), ("top", 1.0.into()), ("skip", 0.0.into()), ("left", 0.0.into()), ("asked", Json::Null)];
        rested(top)
}

pub(crate) fn shut() -> Json {
        state([("menu", Json::Null)])
}

pub(crate) fn asked(event: &Json, kind: &'static str, names: &[&'static str]) -> Json {
        kept(event, names).with("type", kind)
}

pub(crate) fn one(row: Json) -> Vec<Json> {
        [row].into()
}
