use crate::cast::{back, cast, renamed};
use ai_ax_server_ui_compiler_pass_plan_share::{Draft, Json, Text, Tree, bare, blended};
use alloc::vec::Vec;

const _HEAD: &str = "pages";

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

fn _noted(item: &Json) -> Json {
        if matches!(item, Json::Map(_)) { bare(item, &["seq"]) } else { item.clone() }
}

fn _turned(draft: &mut Draft, from: &Json, to: &Json) -> Json {
        let (Json::Map(all), mut out) = (to, Vec::new()) else { return Json::Null };
        let seen = |it: &str| if *from.part(it) == Json::Null { draft.get(it) } else { draft.was(it) };
        let was: Vec<Option<Json>> = all.iter().map(|it| seen(&it.0).map(|it| Json::clone(it))).collect();
        for ((path, then), now) in all.iter().zip(was) {
                let held = now.as_ref().map_or(Json::Null, _noted);
                let up = path.rsplitn(3, '/').nth(2).filter(|it| it.contains('/'));
                let is_lost = now.is_none() && *from.part(path) != Json::Null;
                // @NOTE 消す先に、控えが知らない項目 (相手が後から中に置いた項目) が残っているなら、その入れ物は消さない
                let is_held = *then == Json::Null
                        && draft.whole(path)
                                .iter()
                                .any(|it| it.as_str() != &**path && all.iter().all(|on| *on.0 != **it));
                if is_held || *then != Json::Null && (is_lost || up.is_some_and(|it| draft.get(it).is_none())) {
                        out.push((path.clone(), [held.clone(), held].into()));
                        continue;
                }
                let made = _blended(now.as_ref(), from.part(path), then);
                let told = made.as_ref().map_or(Json::Null, _noted);
                if held != *from.part(path) || told != *then {
                        out.push((path.clone(), [held, told].into()));
                }
                match made {
                        Some(made) => draft.put((**path).into(), made),
                        None => draft.cut(path),
                }
        }
        if out.is_empty() { Json::Null } else { Json::Map(out) }
}

pub(crate) fn since(draft: &mut Draft, refs: &Json, [from, to]: [&Json; 2], names: &[Json]) -> Json {
        let [from, to] = [from, to].map(|it| renamed(it, refs, names));
        let undone: Vec<Json> = names.iter().rev().map(back).collect();
        match _turned(draft, &from, &to) {
                Json::Map(all) => Json::Map(
                        all.into_iter()
                                .map(|(path, pair)| {
                                        let [held, made] = ["0", "1"].map(|it| (path.clone(), pair.part(it).clone()));
                                        let [held, made] = [held, made]
                                                .map(|it| undone.iter().fold(it, |it, by| cast(it, refs, by)));
                                        (held.0, [held.1, made.1].into())
                                })
                                .collect(),
                ),
                it => it,
        }
}

// @NOTE 改名は、取り消す時に改名の指示が元へ戻すので、控えには改名を済ませた後の差だけを残す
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
        let mut paths = was.whole(_HEAD);
        paths.extend(now.whole(_HEAD));
        let pairs =
                paths.into_iter().map(|it| (of(&was, &it), of(&now, &it), Text::from(it))).filter(|it| it.0 != it.1);
        let (from, to): (Vec<_>, Vec<_>) = pairs.map(|(old, new, path)| ((path.clone(), old), (path, new))).unzip();
        (!to.is_empty()).then(|| [Json::Map(from), Json::Map(to)].into())
}
