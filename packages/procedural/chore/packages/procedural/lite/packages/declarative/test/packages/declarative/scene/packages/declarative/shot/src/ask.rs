use crate::shot::{Page, quoted};
use ai_ax_share_engine_port::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _where(op: &Json, page: &Page) -> String {
        let is_known = |it: &&Json| it.text().is_some_and(|it| page.cols.iter().any(|to| to == it));
        let mut out = Vec::from([String::from("1")]);
        if let Some(find) = op.part("search").text() {
                let has = |it: &Json| {
                        format!("instr(lower({}), lower({}))", quoted(it.text().unwrap_or(""), '"'), quoted(find, '\''))
                };
                let found: Vec<String> = op.part("scan").list().iter().filter(is_known).map(has).collect();
                out.push(if found.is_empty() { "0".into() } else { format!("({})", found.join(" or ")) });
        }
        out.extend(op.part("equal").get("1").and_then(Json::text).map(|it| format!("\"_id\" = {}", quoted(it, '\''))));
        out.extend(op.part("top").num().map(|it| format!("\"_id\" >= {it}")));
        out.extend(op.part("until").num().map(|it| format!("\"_id\" <= {it}")));
        out.join(" and ")
}

fn _names(head: &Json) -> String {
        let cols: Vec<String> = head.list().iter().filter_map(Json::text).map(|it| quoted(it, '"')).collect();
        cols.join(", ")
}

pub fn near(page: &Page, head: &Json, rows: &[Json]) -> String {
        let nums: Vec<String> = rows.iter().filter_map(|it| it.part("0").num()).map(|it| format!("{it}")).collect();
        let on = quoted(&page.name, '"');
        format!("select {} from {on} where \"_id\" in ({}) order by \"_id\"", _names(head), nums.join(", "))
}

pub fn sorted(op: &Json, page: &Page, head: &Json, ids: &[f64]) -> String {
        let last = if ids.is_empty() && op.part("desc").is_true() { "desc" } else { "asc" };
        let on = quoted(&page.name, '"');
        let spots: Vec<String> = ids.iter().map(|it| format!("{it}")).collect();
        let line = format!("select \"key\" as \"__at\", \"value\" as \"__to\" from json_each('[{}]')", spots.join(","));
        let joined = || (format!("({line}) cross join {on} on \"_id\" = \"__to\""), "\"__at\", ");
        let (from, by) = if ids.is_empty() { (on.clone(), "") } else { joined() };
        let num = |key: &str| op.part(key).num().unwrap_or(0.0);
        format!(
                "select {} from {from} where {} order by {by}\"_id\" {last} limit {} offset {}",
                _names(head),
                _where(op, page),
                num("size"),
                num("skip")
        )
}
