use crate::cell::log;
use crate::field::{bad, count};
use crate::make::{MARK, any, cond, delete, is, need, node, say, seen, texts, update, val};
use crate::scope::{Page, Scope, page};
use crate::slide::slide;
use crate::stamp::born;
use crate::whole::{filled, gone, made, none, now, row_seen, spot, words};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _cells(op: &Json, page: &Page) -> Result<Vec<Json>, String> {
        let mut out: Vec<Json> = page.cols.iter().map(|_| Json::Null).collect();
        let Json::Map(cells) = op.part("cells") else { return Ok(out) };
        for (col, value) in cells {
                let name = &page.col(col)?.name;
                let at = page.cols.iter().position(|it| it.name == *name).unwrap_or(0);
                if out[at] != Json::Null {
                        return bad("row.add.cells");
                }
                out[at].clone_from(value);
        }
        Ok(out)
}

pub(crate) fn add(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let at = count(op, "at", 0.0);
        let (names, mut cells) = (page.names(), _cells(op, page)?);
        born(op, page, &mut cells);
        let on = Json::word(&page.name);
        if at == 0.0 {
                let id = seen("1.0.0");
                let is_blank = cells.iter().all(|it| *it == Json::Null);
                let rows = if is_blank { Vec::new() } else { [cells.clone().into()].into() };
                let cols = if is_blank { Vec::new().into() } else { texts(words(&names)) };
                let next = made(&names, id.clone(), &cells, Vec::new().into());
                let key = ["row".into(), on.clone(), id.clone()];
                let put = node("insert", 1, [on, cols, rows.into(), Json::Null]);
                return Ok([put, log(op, key, none(&names), next), say([[id].into()])].into());
        }
        let value = made(&names, at.into(), &cells, Vec::new().into());
        let mut out = slide(&page.name, at, 1.0, None);
        out.extend(filled(&page.name, &at.into(), &value));
        out.push(log(op, ["gap".into(), on, at.into()], Json::Null, value));
        out.push(say([[at.into()].into()]));
        Ok(out)
}

fn _found<'a>(op: &Json, scope: &'a Scope) -> Result<(&'a Page, Json, Vec<Json>), String> {
        let page = page(scope, op.str("page"))?;
        let at = count(op, "row", 1.0);
        let mut out = Vec::from(row_seen(&page.name, &at.into(), &page.names()));
        out.push(need("1.0", format!("no row: {at}")));
        Ok((page, at.into(), out))
}

pub(crate) fn del(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let (page, row, mut out) = _found(op, scope)?;
        let names = page.names();
        out.extend(gone(&page.name, &row));
        out.push(log(op, ["row".into(), Json::word(&page.name), row], now(&names), none(&names)));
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
        out.push(delete(MARK, spot(&page.name, &row)));
        let blank: Vec<Json> = names.iter().map(|_| Json::Null).collect();
        let next = made(&names, row.clone(), &blank, seen("3"));
        out.push(log(op, ["row".into(), Json::word(&page.name), row], now(&names), next));
        Ok(out)
}
