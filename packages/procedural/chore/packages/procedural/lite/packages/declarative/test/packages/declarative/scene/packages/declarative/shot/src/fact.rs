use ai_ax_share_engine_port::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub type Facts = BTreeMap<Vec<String>, Json>;

const _INKS: [&str; 2] = ["mark", "style"];

const _DATES: [&str; 2] = ["created", "updated"];

pub(crate) fn word(value: &Json) -> String {
        value.num().map_or_else(|| value.text().unwrap_or("").into(), |it| format!("{it}"))
}

fn _is(key: &[String], at: usize, name: &str) -> bool {
        key[0] != "meta" && key.get(at).is_some_and(|it| it.eq_ignore_ascii_case(name))
}

pub fn dates(facts: &Facts) -> Vec<[String; 2]> {
        let is_date = |it: &(&Vec<String>, &Json)| {
                it.0[0] == "style" && it.0[2] == "0" && it.0[4] == "kind" && _DATES.contains(&it.1.text().unwrap_or(""))
        };
        facts.iter().filter(is_date).map(|it| [it.0[1].clone(), it.0[3].clone()]).collect()
}

pub fn undated(facts: &Facts, dated: &[[String; 2]]) -> Facts {
        let is_own = |key: &[String]| key[0] == "cell" || key[0] == "mark";
        let is_dated = |key: &[String]| is_own(key) && dated.iter().any(|it| it[0] == key[1] && it[1] == key[3]);
        facts.iter().filter(|it| !is_dated(it.0)).map(|it| (it.0.clone(), it.1.clone())).collect()
}

pub fn lasting(sides: [&Facts; 2]) -> [Facts; 2] {
        let dated: Vec<[String; 2]> = sides.iter().flat_map(|it| dates(it)).collect();
        sides.map(|it| undated(it, &dated))
}

pub fn renamed(facts: &Facts, page: &str, col: Option<&str>, name: &str) -> Facts {
        let at = if col.is_some() { 3 } else { 1 };
        let named = |(key, value): (&Vec<String>, &Json)| {
                let mut key = key.clone();
                if _is(&key, 1, page) && col.is_none_or(|it| _is(&key, 3, it)) {
                        key[at] = name.into();
                }
                (key, value.clone())
        };
        facts.iter().map(named).collect()
}

pub fn copied(facts: &Facts, page: &str, name: &str) -> Facts {
        let own = facts.iter().filter(|it| _is(it.0, 1, page)).map(|it| (it.0.clone(), it.1.clone())).collect();
        renamed(&own, page, None, name)
}

pub fn moved(from: &Facts, to: &Facts) -> BTreeMap<Vec<String>, Option<Json>> {
        let gone = from.keys().filter(|it| !to.contains_key(*it)).map(|it| (it.clone(), None));
        let made = to.iter().filter(|it| from.get(it.0) != Some(it.1)).map(|it| (it.0.clone(), Some(it.1.clone())));
        gone.chain(made).collect()
}

pub fn merged(facts: &Facts, more: BTreeMap<Vec<String>, Option<Json>>) -> Facts {
        let mut out = facts.clone();
        for (key, value) in more {
                _ = match value {
                        Some(value) => out.insert(key, value),
                        None => out.remove(&key),
                };
        }
        out
}

pub fn inked(facts: &Facts, page: &str, rows: &[Json]) -> Vec<String> {
        let ids: Vec<String> = [0.0.into()].iter().chain(rows.iter().map(|it| it.part("0"))).map(word).collect();
        let is_shown = |key: &[String]| _INKS.contains(&&*key[0]) && key[1] == page && ids.contains(&key[2]);
        facts.iter().filter(|it| is_shown(it.0)).map(|(key, value)| format!("{:?}{value:?}", &key[2..])).collect()
}

pub fn inks(rows: &[Json]) -> Vec<String> {
        let own = rows.iter().filter_map(|it| it.list().split_last());
        let own = own.filter(|it| it.1.last() != Some(&"order".into()));
        own.map(|(value, key)| format!("{:?}{value:?}", key.iter().map(word).collect::<Vec<String>>())).collect()
}

pub(crate) fn titled(op: &Json) -> Json {
        let Json::Map(names) = op.part("names") else { return op.clone() };
        let to = |it: &Json| names.iter().find(|on| it.text() == Some(&*on.0)).map_or(it.clone(), |on| on.1.clone());
        let view = op.part("view").clone();
        let view = if view.is_true() { view.clone().with("by", to(view.part("by"))) } else { view };
        op.clone().with("cols", op.part("cols").list().iter().map(to).collect::<Vec<Json>>()).with("view", view)
}
