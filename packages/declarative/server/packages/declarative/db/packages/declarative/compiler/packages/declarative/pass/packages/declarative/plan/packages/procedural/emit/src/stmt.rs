use crate::query::{conds, expr, select};
use crate::text::{Text, param};
use ai_ax_server_db_share::{Json, print};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _FEW: usize = 500;

fn _values(out: &mut Text, rows: &[Json], size: usize) {
        if rows.len() * size > _FEW {
                let picks: Vec<String> = (0..size).map(|at| format!("j.\"value\" ->> {at}")).collect();
                out.put(" select ").put(&picks.join(", ")).put(" from json_each(?) j where true");
                let all = rows.iter().map(|it| Json::List(it.list().iter().map(param).collect())).collect();
                return out.params.push(print(&Json::List(all)).into());
        }
        for (at, row) in rows.iter().enumerate() {
                out.put(if at > 0 { ", (" } else { " values (" });
                for (at, value) in row.list().iter().enumerate() {
                        out.comma(at).value(value);
                }
                out.put(")");
        }
}

fn _insert(out: &mut Text, cols: &Json, rows: &Json, keys: &Json) {
        if !cols.is_true() {
                out.put(" default values");
                return;
        }
        out.put(" (").names(cols).put(")");
        _values(out, rows.list(), cols.list().len());
        if *keys == Json::Bool(true) {
                out.put(" on conflict do nothing");
        } else if keys.is_true() {
                let rest: Vec<&Json> = cols.list().iter().filter(|it| !keys.list().contains(it)).collect();
                out.put(" on conflict (").names(keys).put(if rest.is_empty() {
                        ") do nothing"
                } else {
                        ") do update set "
                });
                rest.iter().enumerate().for_each(|(at, it)| _ = out.comma(at).name(it).put(" = excluded.").name(it));
                for (at, it) in rest.into_iter().enumerate() {
                        out.put(if at > 0 { " or " } else { " where " }).name(it).put(" is not excluded.").name(it);
                }
        }
}

fn _block(out: &mut Text, [cols, ids, rows, own, late, turn]: [&Json; 6]) {
        let picks: Vec<String> = (0..cols.list().len()).map(|at| format!(", j.\"value\" ->> {at}")).collect();
        out.put(" (\"_id\", ")
                .names(cols)
                .put(") with i(k, id) as materialized (select \"key\", \"value\" ->> 0 from json_each(");
        out.value(ids).put(")) select i.id").put(&picks.concat()).put(" from json_each(").value(rows).put(") j ");
        match turn {
                Json::Null => out.put("left join i on i.k = j.\"key\""),
                _ => out.put("join i on i.k % ").value(turn).put(" = j.\"key\""),
        };
        out.put(" where true on conflict (\"_id\") do update set ");
        own.list().iter().enumerate().for_each(|(at, it)| _ = out.comma(at).name(it).put(" = excluded.").name(it));
        for it in late.list() {
                out.put(", ").name(it).put(" = iif(");
                for (at, on) in own.list().iter().enumerate() {
                        out.put(if at > 0 { " and " } else { "" }).name(on).put(" is excluded.").name(on);
                }
                out.put(", ").name(it).put(", excluded.").name(it).put(")");
        }
}

fn _update(out: &mut Text, set: &Json, by: &Json) {
        for (at, it) in set.list().iter().enumerate() {
                let [col, value] = it.list() else { continue };
                out.put(if at > 0 { ", " } else { " set " }).name(col).put(" = ");
                expr(out, value);
        }
        conds(out, by);
}

fn _fill(out: &mut Text, col: &Json, rows: &Json) {
        out.put(" set ").name(col).put(" = j.\"value\" ->> 1 from json_each(").value(rows);
        out.put(") j where \"_id\" = j.\"value\" ->> 0");
}

fn _pour(out: &mut Text, [page, cols, rows]: [&Json; 3]) {
        let picks: Vec<String> = (0..cols.list().len()).map(|at| format!(", j.\"value\" ->> {at}")).collect();
        out.put(" (\"page\", ").names(cols).put(") select ").value(page).put(&picks.concat());
        out.put(" from json_each(").value(rows).put(") j");
}

fn _create(out: &mut Text, cols: &Json) {
        out.put(r#" ("_id" integer primary key autoincrement"#);
        cols.list().iter().for_each(|it| _ = out.put(", ").name(it).put(" text"));
        out.put(")");
}

fn _copy(out: &mut Text, from: &Json) {
        out.put(" ");
        select(out, from);
}

pub(crate) fn stmt(kind: &str, args: &[Json], is_back: bool) -> Json {
        let mut out = Text::default();
        let [table, rest @ ..] = args else { return Json::Null };
        out.put(match kind {
                "insert" | "copy" | "block" | "pour" => "insert into ",
                "update" | "fill" => "update ",
                "delete" => "delete from ",
                "create" => "create table ",
                "drop" => "drop table ",
                _ => "alter table ",
        });
        out.name(table);
        match (kind, rest) {
                ("insert", [cols, rows, keys]) => _insert(&mut out, cols, rows, keys),
                ("block", [cols, ids, rows, own, late, turn]) => _block(&mut out, [cols, ids, rows, own, late, turn]),
                ("pour", [page, cols, rows]) => _pour(&mut out, [page, cols, rows]),
                ("fill", [col, rows]) => _fill(&mut out, col, rows),
                ("copy", [from]) => _copy(&mut out, from),
                ("update", [set, by]) => _update(&mut out, set, by),
                ("delete", [by]) => conds(&mut out, by),
                ("create", [cols]) => _create(&mut out, cols),
                ("rename", [name]) => _ = out.put(" rename to ").name(name),
                ("add", [col]) => _ = out.put(" add column ").name(col).put(" text"),
                ("cut", [col]) => _ = out.put(" drop column ").name(col),
                ("name", [col, name]) => _ = out.put(" rename column ").name(col).put(" to ").name(name),
                _ => {}
        }
        out.put(if is_back { r#" returning "_id""# } else { "" });
        out.args()
}
