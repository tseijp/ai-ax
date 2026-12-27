use ai_ax_client_share_patch::{Json, kept};
use alloc::vec::Vec;

pub fn state<const N: usize>(patch: [(&'static str, Json); N]) -> Json {
        ["state".into(), Json::map(patch)].into()
}

pub fn told(op: Json, key: &'static str, value: Json) -> Json {
        let key = if key.is_empty() { Json::Null } else { key.into() };
        ["send".into(), op, key, value].into()
}

pub fn send<const N: usize>(kind: &'static str, items: [(&'static str, Json); N]) -> Json {
        let op = items.into_iter().fold(Json::map([("type", kind.into())]), |op, it| op.with(it.0, it.1));
        told(op, "", Json::Null)
}

pub fn rested<const N: usize>(patch: [(&'static str, Json); N]) -> Json {
        let idle = ["at", "far", "seat", "edit", "menu"].map(|it| (it, Json::Null));
        let all = patch.into_iter().chain(idle).map(|it| (it.0.into(), it.1));
        ["state".into(), Json::Map(all.collect())].into()
}

pub fn fresh(page: Json) -> Json {
        let [top, skip, left] = [("top", 1.0), ("skip", 0.0), ("left", 0.0)].map(|it| (it.0, it.1.into()));
        rested([("page", page), top, skip, left, ("asked", Json::Null), ("keep", Json::Null)])
}

pub fn shut() -> Json {
        state([("menu", Json::Null)])
}

pub fn asked(event: &Json, kind: &'static str, names: &[&'static str]) -> Json {
        kept(event, names).with("type", kind)
}

pub fn one(row: Json) -> Vec<Json> {
        [row].into()
}
