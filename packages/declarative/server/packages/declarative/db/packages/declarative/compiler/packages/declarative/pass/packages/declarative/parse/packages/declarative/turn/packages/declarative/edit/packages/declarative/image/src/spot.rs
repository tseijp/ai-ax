use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, Op, cols, cond, delete, insert, is, make, pick, select, texts, update, val,
};
use alloc::string::String;
use alloc::vec::Vec;

pub fn spot(page: &str, row: &Json, col: &str) -> Vec<Json> {
        [is("page", Json::word(page)), is("row", row.clone()), is("col", Json::word(col))].into()
}

pub(crate) fn keyed(key: &[Json], rows: &Json) -> Vec<Json> {
        rows.list().iter().map(|it| Json::List([key, it.list()].concat())).collect()
}

pub(crate) fn ranked(mut rows: Vec<Json>) -> Json {
        let text = |it: &Json, key: &str| String::from(it.str(key));
        let start = |it: &Json| it.part("1").num().unwrap_or(0.0) as u32;
        rows.sort_by_cached_key(|it| (text(it, "0").to_ascii_lowercase(), start(it), text(it, "3"), text(it, "1")));
        rows.into()
}

pub fn marks_seen(to: u8, page: &str, row: &Json, col: &str) -> Json {
        pick(to, select(MARK, cols(MARKS.into_iter().skip(3)), spot(page, row, col), ["start", "name"]))
}

pub fn cell_seen(page: &str, row: &Json, col: &str) -> [Json; 2] {
        [
                pick(1, select(Json::word(page), cols([Json::word(col)]), [is("_id", row.clone())], [])),
                marks_seen(2, page, row, col),
        ]
}

pub fn cell_put(page: &str, row: &Json, col: &str, text: &Json, marks: &Json) -> Vec<Json> {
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

pub fn who(op: &Json) -> Json {
        String::from(op.str("id")).into()
}

pub fn log(op: &Json, key: impl Into<Json>, from: impl Into<Json>, to: impl Into<Json>) -> Json {
        make(Op::Log, [who(op), key.into(), from.into(), to.into(), op.part("turn").clone()])
}
