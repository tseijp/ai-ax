use crate::fact::{Facts, word};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _PAGES: &str = r#"select m."name", i."name" from "sqlite_master" m, pragma_table_info(m."name") i where m."type" = 'table' and m."name" not like 'sqlite!_%' escape '!' and substr(m."name", 1, 1) <> '_' order by m."rowid", i."cid""#;

const _MORE: [(&str, &str); 4] = [
        ("style", r#"select "page", "row", "col", "name", "value" from "_style" where "name" <> 'order'"#),
        ("order", r#"select "page", "row", "col", "value" from "_style" where "name" = 'order' and "row" = 0"#),
        ("mark", r#"select "page", "row", "col", "start", "stop", "name", "value" from "_mark""#),
        ("meta", r#"select "key", "value" from "_meta""#),
];

const _NEAR: usize = 400;

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Page {
        pub name: String,
        pub cols: Vec<String>,
        pub rows: Vec<u32>,
}

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Shot {
        pub pages: Vec<Page>,
        pub facts: Facts,
}

fn _query(sql: &str) -> Json {
        Json::map([("type", "query".into()), ("text", Json::word(sql))])
}

pub fn quoted(name: &str, mark: char) -> String {
        format!("{mark}{}{mark}", name.replace(mark, &format!("{mark}{mark}")))
}

pub fn heads() -> Json {
        _query(_PAGES)
}

pub fn read(heads: &Json) -> Vec<Page> {
        let mut out: Vec<Page> = Vec::new();
        for line in heads.list() {
                if out.last().is_none_or(|it| it.name != line.str("0")) {
                        out.push(Page { name: line.str("0").into(), ..Page::default() });
                        continue;
                }
                out.iter_mut().rev().take(1).for_each(|it| it.cols.push(line.str("1").into()));
        }
        out
}

pub fn asks(pages: &[Page]) -> Vec<Json> {
        let rows = |page: &Page| {
                let on = quoted(&page.name, '"');
                let cols = page.cols.iter().map(|it| format!(", {}", quoted(it, '"'))).collect::<String>();
                let near = |way: &str| {
                        format!("\"_id\" in (select \"_id\" from {on} order by \"_id\" {way} limit {_NEAR})")
                };
                let count = format!("(select count(*) from {on})");
                let [first, last] = [near("asc"), near("desc")];
                _query(&format!("select \"_id\", {count}{cols} from {on} where {first} or {last} order by \"_id\""))
        };
        pages.iter().map(rows).chain(_MORE.map(|it| _query(it.1))).collect()
}

fn _rows(page: &mut Page, rows: &Json, facts: &mut Facts) {
        let key = |kind: &str, row: &str, col: &str| [kind, &page.name, row, col].map(String::from).to_vec();
        facts.insert(key("count", "", ""), rows.part("0").get("1").cloned().unwrap_or(0.0.into()));
        page.cols.iter().for_each(|col| _ = facts.insert(key("col", "0", col), true.into()));
        for line in rows.list() {
                let cells = page.cols.iter().zip(line.list().iter().skip(2));
                facts.extend(cells.map(|(col, cell)| (key("cell", &word(line.part("0")), col), cell.clone())));
        }
        page.rows = rows.list().iter().filter_map(|it| it.part("0").num()).map(|it| it as u32).collect();
}

fn _lined(page: &Page, facts: &mut Facts) {
        let key = |col: &str| ["order", &page.name, "0", col].map(String::from).to_vec();
        let rank = |it: Json| it.text().and_then(|it| it.parse().ok()).or(it.num());
        let seat = |at: usize, held: Option<Json>| held.and_then(rank).unwrap_or(at as f64 + 1.0);
        let places = page.cols.iter().enumerate();
        let mut seats: Vec<(f64, &String)> = places.map(|(at, col)| (seat(at, facts.remove(&key(col))), col)).collect();
        seats.sort_by(|left, right| left.0.total_cmp(&right.0));
        facts.insert(key(""), seats.into_iter().map(|it| Json::word(it.1)).collect::<Vec<Json>>().into());
}

pub fn lined(kind: &str, op: &Json, [from, to]: [&Facts; 2]) -> Option<bool> {
        let is = |it: &String, name: &str| it.eq_ignore_ascii_case(name);
        let held = |facts: &Facts| {
                let found = facts.iter().find(|it| it.0[0] == "order" && is(&it.0[1], op.str("page")))?;
                Some(found.1.list().iter().filter_map(Json::text).map(String::from).collect::<Vec<String>>())
        };
        let ([before, name], mut want, now) = (["before", "name"].map(|it| op.str(it)), held(from)?, held(to)?);
        for col in [op.part("col")].into_iter().chain(op.part("col").list()).filter_map(Json::text) {
                let at = want.iter().position(|it| is(it, before)).unwrap_or(want.len());
                match kind {
                        "col.add" | "cols.add" => want.insert(at, col.into()),
                        "col.del" | "cols.del" => want.retain(|it| !is(it, col)),
                        "col.name" => want.iter_mut().filter(|it| is(it, col)).for_each(|it| *it = name.into()),
                        _ => {}
                }
        }
        let kept = |list: &[String], other: &[String]| -> Vec<String> {
                list.iter().filter(|it| other.contains(it)).cloned().collect()
        };
        Some(if kind.starts_with("col") { now == want } else { kept(&now, &want) == kept(&want, &now) })
}

pub fn shot(mut pages: Vec<Page>, found: &[Json]) -> Shot {
        let mut facts = Facts::new();
        let (rows, more) = found.split_at(pages.len());
        pages.iter_mut().zip(rows).for_each(|it| _rows(it.0, it.1, &mut facts));
        for ((kind, _), lines) in _MORE.into_iter().zip(more) {
                for line in lines.list() {
                        let Some((value, key)) = line.list().split_last() else { continue };
                        let key = [String::from(kind)].into_iter().chain(key.iter().map(word)).collect();
                        facts.insert(key, value.clone());
                }
        }
        pages.iter().for_each(|it| _lined(it, &mut facts));
        facts.retain(|key, _| key[0] != "order" || key[3].is_empty());
        Shot { pages, facts }
}
