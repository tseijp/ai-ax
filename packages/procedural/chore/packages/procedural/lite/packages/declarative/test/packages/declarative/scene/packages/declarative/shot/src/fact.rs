use ai_ax_share_engine_port::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub type Facts = BTreeMap<Vec<String>, Json>;

const _INKS: [&str; 2] = ["mark", "style"];

const _DATES: [&str; 2] = ["created", "updated"];

const _TIMED: [&str; 6] = ["cells", "span", "cell", "row.add", "row.copy", "row.clear"];

pub(crate) fn word(value: &Json) -> String {
        value.num().map_or_else(|| value.text().unwrap_or("").into(), |it| format!("{it}"))
}

fn _same(name: &str, other: &str) -> bool {
        name.eq_ignore_ascii_case(other)
}

fn _is(key: &[String], at: usize, name: &str) -> bool {
        key[0] != "meta" && key.get(at).is_some_and(|it| _same(it, name))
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
        facts.iter().filter(|it| it.0[0] != "order" && !is_dated(it.0)).map(|it| (it.0.clone(), it.1.clone())).collect()
}

pub fn lasting(sides: [&Facts; 2]) -> [Facts; 2] {
        let dated: Vec<[String; 2]> = sides.iter().flat_map(|it| dates(it)).collect();
        sides.map(|it| undated(it, &dated))
}

pub fn stamped(kind: &str, op: &Json, [from, to]: [&Facts; 2]) -> Option<bool> {
        let now = op
                .get("now")
                .filter(|it| it.text().is_some() && _TIMED.contains(&kind) && !op.part("was").is_true())?;
        let kind_of = |facts: &Facts, at: [&String; 2]| {
                facts.get(&["style", at[0], "0", at[1], "kind"].map(String::from).to_vec()).cloned()
        };
        let is_named = |col: &str| {
                let own = [op.part("col")].into_iter().chain(op.part("cols").list());
                let Json::Map(cells) = op.part("cells") else {
                        return own.filter_map(Json::text).any(|it| _same(it, col));
                };
                cells.iter().any(|it| _same(&it.0, col))
        };
        let dated: Vec<[String; 2]> = dates(to).into_iter().filter(|it| _same(&it[0], op.str("page"))).collect();
        let is_plain = |it: &[String; 2]| {
                !is_named(&it[1]) && kind_of(from, [&it[0], &it[1]]) == kind_of(to, [&it[0], &it[1]])
        };
        let changes = moved(from, to);
        if dated.is_empty() || !dated.iter().all(is_plain) || changes.keys().any(|it| it[0] == "col") {
                return None;
        }
        let is_dated = |key: &[String]| key[0] == "cell" && dated.iter().any(|it| it[0] == key[1] && it[1] == key[3]);
        let is_changed = |key: &[String]| changes.keys().any(|it| it[..3] == key[..3] && !is_dated(it));
        let is_right = |(key, value): (&Vec<String>, &Json)| {
                let is_live = kind_of(to, [&key[1], &key[3]]) == Some("updated".into());
                let is_loose = is_live && _TIMED[..2].contains(&kind) && value == now;
                let is_fresh = (is_live && is_changed(key)) || !from.contains_key(key);
                is_loose || Some(value) == if is_fresh { Some(now) } else { from.get(key) }
        };
        Some(to.iter().filter(|it| is_dated(it.0)).all(is_right))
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

pub(crate) fn blank(facts: &Facts, page: &str, at: usize, name: &str) -> Facts {
        let is_on = |key: &[String]| _is(key, 1, page) && _is(key, at, name);
        let mut out = facts.clone();
        out.retain(|key, _| key[0] != "mark" || !is_on(key));
        out.iter_mut().filter(|it| it.0[0] == "cell" && is_on(it.0)).for_each(|it| *it.1 = Json::Null);
        out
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
