use ai_ax_server_db_compiler_pass_parse_share::{Json, merged};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _CODE: u32 = 0xe000;

const _MOST: usize = 6000;

const _WIDE: f64 = 1e9;

pub(crate) fn listed(items: &[String]) -> Json {
        if items.is_empty() { "[]".into() } else { format!("[\"{}\"]", items.join("\",\"")).into() }
}

pub(crate) fn items(text: &str) -> Option<Vec<&str>> {
        if text.is_empty() || text == "[]" {
                return Some(Vec::new());
        }
        let items: Vec<&str> = text.strip_prefix("[\"")?.strip_suffix("\"]")?.split("\",\"").collect();
        items.iter().all(|it| _is_whole(it)).then_some(items)
}

fn _mixed_text(all: [&str; 3]) -> String {
        let [base, mine, next] = all.map(|it| Json::map([("text", Json::word(it))]));
        merged(&base, &mine, &next).str("text").into()
}

fn _is_whole(text: &str) -> bool {
        let mut rest = text.chars();
        while let Some(it) = rest.next() {
                if it == '"' || (it == '\\' && !rest.next().is_some_and(|it| "\"\\/bfnrtu".contains(it))) {
                        return false;
                }
        }
        true
}

fn _woven(all: [&str; 3]) -> String {
        let made = _mixed_text(all);
        if _is_whole(&made) { made } else { format!("{} {}", all[1], all[2]) }
}

pub fn picked(sides: [&Json; 3]) -> Option<Json> {
        let dyed = |it: &Json| {
                let (size, marks) = (it.str("text").encode_utf16().count() as f64, it.part("marks").list());
                let is_all = |it: &Json| it.part("0").num() <= Some(0.0) && it.part("1").num() >= Some(size);
                let worn = |it: &Json| [&[0.0.into(), _WIDE.into()], &it.list()[2..]].concat().into();
                marks.iter().all(is_all).then(|| marks.iter().map(worn).collect::<Vec<Json>>())
        };
        let [was, own, other] = sides.map(dyed);
        let marks = if was == own { other.clone()? } else { own.clone()? };
        let [base, mine, next] = sides.map(|it| items(it.str("text")));
        let all = [base?, mine?, next?];
        let names = all.concat();
        if was.is_none() || other.is_none() || names.len() > _MOST {
                return None;
        }
        let made: Vec<String> = if all.iter().all(|it| it.len() == all[0].len()) {
                (0..all[0].len()).map(|at| _woven([0, 1, 2].map(|it| all[it][at]))).collect()
        } else {
                let nth = |it: &&str| names.iter().position(|on| on == it).unwrap_or(0) as u32;
                let is_in = |at: usize, it: &&&str| all[at].contains(it);
                let own = all[1].iter().filter(|it| is_in(0, it) || !is_in(2, it)).copied().collect();
                let other = all[2].iter().filter(|it| is_in(1, it) || !is_in(0, it)).copied().collect();
                let coded = |it: &Vec<&str>| it.iter().filter_map(|it| char::from_u32(_CODE + nth(it))).collect();
                let sides: [String; 3] = [&all[0], &own, &other].map(coded);
                let woven = _mixed_text(sides.each_ref().map(|it| &**it));
                woven.chars().map(|it| names[(u32::from(it) - _CODE) as usize].into()).collect()
        };
        let [base, mine, next] = sides.map(|it| it.str("text"));
        let late = if mine == base { [next, mine] } else { [mine, next] };
        let bare = late.into_iter().find(|it| made.is_empty() && !it.contains('"'));
        let text = bare.map_or_else(|| listed(&made), Json::word);
        Some(Json::map([("text", text), ("marks", marks.into())]))
}
