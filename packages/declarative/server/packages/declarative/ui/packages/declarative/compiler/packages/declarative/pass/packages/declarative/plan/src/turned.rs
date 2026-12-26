use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, bare, blended};
use alloc::vec::Vec;

const _MERGED: [&str; 3] = ["text", "marks", "rows"];

fn _blended(now: Option<&Json>, from: &Json, to: &Json) -> Option<Json> {
        let is_plain = [from, to].iter().all(|it| !matches!(it, Json::Map(_)));
        if is_plain && now.is_some_and(|it| it != from) {
                return now.cloned();
        }
        let (Some(now), Json::Map(new)) = (now, to) else { return Some(to.clone()).filter(|it| *it != Json::Null) };
        if *from == Json::Null {
                return Some(now.clone());
        }
        let Json::Map(old) = from else { return Some(now.clone()) };
        let is_same = |key: &str| now.part(key) == from.part(key);
        let gone: Vec<&str> = old.iter().map(|it| &*it.0).filter(|it| to.get(it).is_none() && is_same(it)).collect();
        let kept = new.iter().filter(|it| from.get(&it.0) != Some(&it.1) && is_same(&it.0));
        let made = kept.fold(bare(now, &gone), |made, (key, value)| made.with(key.clone(), value.clone()));
        if _MERGED.into_iter().all(is_same) {
                return Some(made);
        }
        let joined = blended(from, now, to);
        let texts = _MERGED.into_iter().filter_map(|key| Some((key, joined.get(key)?.clone())));
        Some(texts.fold(made, |made, (key, value)| made.with(key, value)))
}

pub(crate) fn turned(draft: &mut Draft, from: &Json, to: &Json) -> Json {
        let (Json::Map(all), mut out) = (to, Vec::new()) else { return Json::Null };
        let seen = |it: &str| if *from.part(it) == Json::Null { draft.get(it) } else { draft.was(it) };
        let was: Vec<Option<Json>> = all.iter().map(|it| seen(&it.0).map(|it| Json::clone(it))).collect();
        for ((path, then), now) in all.iter().zip(was) {
                let held = now.clone().unwrap_or_default();
                let up = path.rsplitn(3, '/').nth(2).filter(|it| it.contains('/'));
                let is_lost = now.is_none() && *from.part(path) != Json::Null;
                if *then != Json::Null && (is_lost || up.is_some_and(|it| draft.get(it).is_none())) {
                        out.push((path.clone(), [held.clone(), held].into()));
                        continue;
                }
                let made = _blended(now.as_ref(), from.part(path), then);
                if held != *from.part(path) || made.as_ref().unwrap_or(&Json::Null) != then {
                        out.push((path.clone(), [held, made.clone().unwrap_or_default()].into()));
                }
                match made {
                        Some(made) => draft.put((**path).into(), made),
                        None => draft.cut(path),
                }
        }
        if out.is_empty() { Json::Null } else { Json::Map(out) }
}
