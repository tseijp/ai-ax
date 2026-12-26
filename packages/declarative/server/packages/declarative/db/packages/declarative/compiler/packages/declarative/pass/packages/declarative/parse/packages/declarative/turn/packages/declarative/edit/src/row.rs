use crate::paint::none_of;
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, MUTE, Page, STYLE, STYLES, Scope, any, bad, cols, cond, count, delete, is, need, node, page,
        pick, say, seen, select, texts, update, val,
};
use ai_ax_server_db_compiler_pass_parse_turn_edit_cast::picks;
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{
        away, born, filled, line, log, made, none, now, row_seen, rows_gone, rows_whole, shifted, words,
};
use alloc::format;
use alloc::string::String;
use alloc::vec;
use alloc::vec::Vec;

fn _cells(op: &Json, page: &Page) -> Result<Vec<Json>, String> {
        let mut out: Vec<Json> = page.cols.iter().map(|_| Json::Null).collect();
        let Json::Map(cells) = op.part("cells") else { return Ok(out) };
        for (col, value) in cells {
                let on = page.col(col)?;
                let at = page.cols.iter().position(|it| it.name == on.name).unwrap_or(0);
                if out[at] != Json::Null {
                        return bad("row.add.cells");
                }
                out[at] = picks(&on.kind, value, op.part("now"));
        }
        Ok(out)
}

pub(crate) fn suited(op: &Json, page: &Page, names: &[String], rows: Vec<Json>) -> Result<Vec<Json>, String> {
        let kinds = names.iter().map(|it| page.col(it).map(|it| &it.kind)).collect::<Result<Vec<&Json>, _>>()?;
        let line = |it: &Json| {
                kinds.iter().zip(it.list()).map(|it| picks(it.0, it.1, op.part("now"))).collect::<Vec<Json>>().into()
        };
        Ok(if kinds.iter().any(|it| it.is_true()) { rows.iter().map(line).collect() } else { rows })
}

pub(crate) fn add(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let at = count(op, "at", 0.0);
        let (names, mut cells) = (page.names(), _cells(op, page)?);
        born(op, page, &mut cells);
        let on = Json::word(&page.name);
        let size = count(op, "size", 1.0) as usize;
        if at == 0.0 {
                let is_blank = cells.iter().all(|it| *it == Json::Null);
                let (cols, row) = if is_blank {
                        (texts(["_id"]), Vec::from([Json::Null]))
                } else {
                        (texts(words(&names)), cells.clone())
                };
                let mut out = Vec::from([node(
                        "insert",
                        1,
                        [on.clone(), cols, vec![Json::List(row); size].into(), Json::Null],
                )]);
                for id in (0..size).map(|it| seen(format!("1.{it}.0"))) {
                        let next = made(&names, id.clone(), &cells, Vec::new().into());
                        out.push(log(op, ["row".into(), on.clone(), id], none(&names), next));
                }
                out.push(say(seen("1")));
                return Ok(out);
        }
        let ids: Vec<Json> = (0..size).map(|it| (at + it as f64).into()).collect();
        let mut out = shifted(&page.name, [at, ids.len() as f64], None);
        for id in &ids {
                let value = made(&names, id.clone(), &cells, Vec::new().into());
                out.extend(filled(&page.name, id, &value));
                out.push(log(op, ["gap".into(), on.clone(), id.clone()], Json::Null, value));
        }
        out.push(say(ids.into_iter().map(|it| [it].into()).collect::<Vec<Json>>()));
        Ok(out)
}

fn _found<'a>(op: &Json, scope: &'a Scope) -> Result<(&'a Page, Json, Vec<Json>), String> {
        let page = page(scope, op.str("page"))?;
        let Some(at) = op.part("row").num() else { return bad("row") };
        let mut out = Vec::from(row_seen(&page.name, &at.into(), &page.names()));
        out.push(need("1.0", format!("no row: {}", at as i64)));
        Ok((page, at.into(), out))
}

pub(crate) fn copy(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let (page, row, mut out) = _found(op, scope)?;
        let (names, on, id) = (page.names(), Json::word(&page.name), seen("4.0.0"));
        let cells: Vec<Json> = (1..=names.len()).map(|it| seen(format!("1.0.{it}"))).collect();
        let by = [&line(&page.name, &row)[..], &[cond("!=", "col", "")]].concat();
        let copied = |table: &'static str, keys: &[&'static str]| {
                let own = [val(on.clone()), val(id.clone())].into_iter().chain(cols(keys[2..].iter().copied()));
                node("copy", MUTE, [table.into(), select(table, own.collect::<Vec<Json>>(), by.clone(), [])])
        };
        let made =
                [texts(words(&names)), [core::slice::from_ref(&id), &cells[..]].concat().into(), seen("2"), seen("5")];
        let rows = if names.is_empty() { Vec::new() } else { [cells.into()].into() };
        out.push(pick(5, select(STYLE, cols(STYLES.into_iter().skip(2)), by.clone(), ["col", "name"])));
        out.push(node("insert", 4, [on.clone(), texts(words(&names)), rows.into(), Json::Null]));
        out.extend([copied(MARK, &MARKS), copied(STYLE, &STYLES)]);
        out.push(log(op, ["row".into(), on.clone(), id.clone()], none(&names), made));
        out.push(say([[id].into()]));
        Ok(out)
}

pub(crate) fn clear(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let (page, row, mut out) = _found(op, scope)?;
        let names = page.names();
        if !names.is_empty() {
                let set: Vec<Json> = words(&names).map(|it| [it, val(Json::Null)].into()).collect();
                let kept = any(words(&names).map(|it| cond("!=", it, Json::Null)).collect());
                out.push(update(Json::word(&page.name), set, [is("_id", row.clone()), kept]));
        }
        out.push(delete(MARK, line(&page.name, &row)));
        let blank: Vec<Json> = names.iter().map(|_| Json::Null).collect();
        let next = made(&names, row.clone(), &blank, seen("3"));
        out.push(log(op, ["row".into(), Json::word(&page.name), row], now(&names), next));
        Ok(out)
}

pub(crate) fn gone(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let (ids, names, none) = (seen("1"), page.names(), || Vec::new().into());
        let heads = texts(words(&names));
        let mut out = Vec::from([pick(1, op.part("on").clone()), need("1.0", none_of(op))]);
        out.extend(rows_whole(2, page, &names, &ids));
        out.extend(rows_gone(&page.name, &ids));
        out.push(away(&page.name, ids.clone(), false));
        let from = [heads.clone(), seen("2"), seen("3"), seen("4")];
        out.push(log(op, ["block".into(), Json::word(&page.name)], from, [heads, none(), none(), none()]));
        out.push(say(ids));
        Ok(out)
}
