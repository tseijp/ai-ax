use crate::field::count;
use crate::make::{MARK, cols, cond, delete, insert, is, make, need, pick, seen, select, texts, update, val};
use crate::scope::{Scope, page};
use crate::stamp::changed;
use ai_ax_server_db_share::{Json, Op};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const FAR: f64 = 2_147_483_646.0;

pub(crate) const MARKS: [&str; 7] = ["page", "row", "col", "start", "stop", "name", "value"];

fn _marks(op: &Json, text: &Json) -> Json {
        let size = text.text().map_or(0, |it| it.encode_utf16().count()) as f64;
        let edge = |it: &Json, key: &str| it.part(key).num().unwrap_or(0.0);
        let mark = |it: &Json| {
                let ends = [edge(it, "0").max(0.0).into(), edge(it, "1").min(size).into()];
                [&ends[..], &it.list()[2..]].concat()
        };
        let mut out: Vec<Vec<Json>> = op.part("marks").list().iter().map(mark).collect();
        let key = |it: &Vec<Json>| (it[0].num().unwrap_or(0.0) as u32, String::from(it[2].text().unwrap_or("")));
        out.retain(|it| it[0].num() < it[1].num());
        out.reverse();
        out.sort_by_key(key);
        out.dedup_by_key(|it| key(it));
        Json::List(out.into_iter().map(Json::List).collect())
}

pub(crate) fn spot(page: &str, row: &Json, col: &str) -> Vec<Json> {
        [is("page", Json::word(page)), is("row", row.clone()), is("col", Json::word(col))].into()
}

pub(crate) fn keyed(key: &[Json], rows: &Json) -> Vec<Json> {
        rows.list().iter().map(|it| Json::List([key, it.list()].concat())).collect()
}

pub(crate) fn ranked(mut rows: Vec<Json>) -> Json {
        let text = |it: &Json, key: &str| String::from(it.str(key));
        let start = |it: &Json| it.part("1").num().unwrap_or(0.0) as u32;
        rows.sort_by_cached_key(|it| (text(it, "0"), start(it), text(it, "3"), text(it, "1")));
        rows.into()
}

pub(crate) fn cell_seen(page: &str, row: &Json, col: &str) -> [Json; 2] {
        [
                pick(1, select(Json::word(page), cols([Json::word(col)]), [is("_id", row.clone())], [])),
                pick(2, select(MARK, cols(MARKS.into_iter().skip(3)), spot(page, row, col), ["start", "name"])),
        ]
}

pub(crate) fn cell_put(page: &str, row: &Json, col: &str, text: &Json, marks: &Json) -> Vec<Json> {
        let set: Json = [Json::word(col), val(text.clone())].into();
        let mut out = Vec::from([
                update(Json::word(page), [set], [is("_id", row.clone()), cond("!=", Json::word(col), text.clone())]),
                delete(MARK, spot(page, row, col)),
        ]);
        if marks.is_true() {
                out.push(insert(MARK, texts(MARKS), keyed(&[Json::word(page), row.clone(), Json::word(col)], marks)));
        }
        out
}

pub(crate) fn who(op: &Json) -> Json {
        String::from(op.str("id")).into()
}

pub(crate) fn log(op: &Json, key: impl Into<Json>, from: impl Into<Json>, to: impl Into<Json>) -> Json {
        make(Op::Log, [who(op), key.into(), from.into(), to.into()])
}

pub(crate) fn cell(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let col = &page.col(op.str("col"))?.name;
        let (at, text) = (count(op, "row", 1.0), op.part("text").clone());
        let (row, marks) = (at.into(), _marks(op, &text));
        let mut out = Vec::from(cell_seen(&page.name, &row, col));
        out.push(need("1.0", format!("no row: {at}")));
        out.extend(cell_put(&page.name, &row, col, &text, &marks));
        out.extend(changed(op, page, &row, col));
        let key = ["cell".into(), Json::word(&page.name), row, Json::word(col)];
        out.push(log(op, key, [seen("1.0.0"), seen("2")], [text, marks]));
        Ok(out)
}
