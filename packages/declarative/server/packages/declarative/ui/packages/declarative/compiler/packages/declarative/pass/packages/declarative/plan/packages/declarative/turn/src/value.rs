use crate::way::Side;
use ai_ax_server_ui_compiler_pass_plan_share::{Json, Text, bare, blended};
use alloc::collections::BTreeSet;
use alloc::string::String;
use alloc::vec::Vec;

const _MERGED: [&str; 3] = ["text", "marks", "rows"];

// @NOTE 列の rename でラベルの文字が変わっただけの item は、書き換えに数えない
pub(crate) fn is_written(now: &Json, from: &Json, names: &[Json]) -> bool {
        let pair = [from.part("text").clone(), now.part("text").clone()];
        let is_named = names.iter().any(|by| by.str("0") == "col" && by.list()[2..] == pair);
        !is_named && _MERGED.iter().any(|key| now.part(key) != from.part(key))
}

fn _span(old: &[char], new: &[char]) -> [usize; 2] {
        let head = old.iter().zip(new).take_while(|it| it.0 == it.1).count();
        let tail = old[head..].iter().rev().zip(new[head..].iter().rev()).take_while(|it| it.0 == it.1).count();
        [head, old.len() - tail]
}

// @NOTE 自分が書いた範囲を他の client が書き直していたら、undo で文字を merge せず、他の client の文字を残す
fn _is_crossed(now: &Json, from: &Json, to: &Json) -> bool {
        let [now, from, to] = [now, from, to].map(|it| it.str("text").chars().collect::<Vec<char>>());
        let [mine, other] = [_span(&from, &to), _span(&from, &now)];
        mine[0] < other[1] && other[0] < mine[1]
}

fn _blended(now: &Json, from: &Json, to: &Json) -> Json {
        let (Json::Map(old), Json::Map(new)) = (from, to) else { return now.clone() };
        let is_same = |key: &str| now.part(key) == from.part(key);
        let gone: Vec<&str> = old.iter().map(|it| &*it.0).filter(|it| to.get(it).is_none() && is_same(it)).collect();
        let kept = new.iter().filter(|it| from.get(&it.0) != Some(&it.1) && is_same(&it.0));
        let made = kept.fold(bare(now, &gone), |made, (key, value)| made.with(key.clone(), value.clone()));
        if _MERGED.into_iter().all(is_same) || _is_crossed(now, from, to) {
                return made;
        }
        let joined = blended(from, now, to);
        let texts = _MERGED.into_iter().filter_map(|key| Some((key, joined.get(key)?.clone())));
        texts.fold(made, |made, (key, value)| made.with(key, value))
}

// @NOTE page の外の値は、他の client が変更していなければ undo log の値にし、変更していれば他の client の値を残す
fn _plain([now, from, to]: [Option<&Json>; 3]) -> Json {
        match [now, from, to] {
                _ if now == from => to.cloned().unwrap_or(Json::Null),
                [Some(now), Some(from), Some(to)] => _blended(now, from, to),
                _ => now.cloned().unwrap_or(Json::Null),
        }
}

pub(crate) fn plains(sides: [&Side; 3]) -> impl Iterator<Item = (Text, Json)> {
        let keys: BTreeSet<&String> = sides.iter().flat_map(|it| it.keys()).collect();
        keys.into_iter().map(move |key| (key.clone().into(), _plain(sides.map(|it| it.get(key)))))
}

// @NOTE 削除されていた page を戻す時は、公開 flag (form) を設定しない
pub(crate) fn valued([now, from, to]: [Option<&Json>; 3]) -> Json {
        let Some(now) = now else { return to.map_or(Json::Null, |it| bare(it, &["form"])) };
        let (Some(from), Some(to)) = (from, to) else { return now.clone() };
        _blended(now, from, to)
}
