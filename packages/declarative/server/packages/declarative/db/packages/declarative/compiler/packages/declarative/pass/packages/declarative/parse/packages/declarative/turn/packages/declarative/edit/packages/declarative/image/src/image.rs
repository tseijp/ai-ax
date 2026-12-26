use crate::spot::keyed;
use crate::whole::{ided, lasting, of, words};
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, MUTE, Page, STYLE, STYLES, cols, cond, delete, insert, is, listed, node, pick, seen, select,
        texts, update, val,
};
use alloc::string::String;
use alloc::vec::Vec;

pub const ORDER: &str = "order";

const _CELL: [&str; 2] = ["page", "col"];

fn _on(page: &str, col: &str) -> [Json; 2] {
        [is("page", Json::word(page)), is("col", Json::word(col))]
}

fn _rest<'a>(names: &[&'a str]) -> Vec<&'a str> {
        names.iter().copied().filter(|it| !_CELL.contains(it)).collect()
}

pub(crate) fn put(to: impl Into<Json>, names: Vec<Json>, rows: Vec<Json>, keys: &[&'static str]) -> Vec<Json> {
        let node = insert(to, Json::List(names), rows.clone());
        let mut parts = node.items();
        if !keys.is_empty() {
                parts[5] = texts(keys.iter().copied());
        }
        if rows.is_empty() { Vec::new() } else { [parts.into()].into() }
}

pub fn col_seen(page: &str, col: &str) -> Vec<Json> {
        let cells = select(
                Json::word(page),
                cols(["_id".into(), Json::word(col)]),
                [cond("!=", Json::word(col), Json::Null)],
                ["_id"],
        );
        let marks = select(MARK, cols(_rest(&MARKS)), _on(page, col), ["row", "start", "name"]);
        let [on, of] = _on(page, col);
        let styles = select(STYLE, cols(_rest(&STYLES)), [on, of, cond("!=", "name", ORDER)], ["row", "name"]);
        [pick(1, cells), pick(2, marks), pick(3, styles)].into()
}

pub fn col_held(page: &Page, col: &str, cells: &Json) -> (Vec<Json>, [Json; 2]) {
        if !lasting(page).iter().any(|it| it == col) {
                return (Vec::new(), [Json::Null, Json::Null]);
        }
        ([pick(4, [Json::word(&page.name), cells.clone()].into())].into(), [seen("1"), seen("4")])
}

pub fn col_now(next: &Json) -> Json {
        [seen("1"), seen("2"), seen("3"), next.clone()].into()
}

pub fn col_put(page: &str, col: &str, image: &Json) -> Vec<Json> {
        let key = [page, col].map(Json::word);
        let names = |all: &[&'static str]| _CELL.into_iter().chain(_rest(all)).map(Json::from).collect();
        let [cells, marks, styles] = ["0", "1", "2"].map(|it| image.part(it));
        let fill = (*cells != Vec::new().into())
                .then(|| node("fill", MUTE, [key[0].clone(), key[1].clone(), cells.clone()]));
        listed([
                fill.into_iter().collect(),
                put(MARK, names(&MARKS), keyed(&key, marks), &[]),
                put(STYLE, names(&STYLES), keyed(&key, styles), &["page", "row", "col", "name"]),
        ])
}

pub fn col_blank(page: &str, col: &str) -> [Json; 2] {
        let set = [[Json::word(col), val(Json::Null)].into()];
        [update(Json::word(page), set, [cond("!=", Json::word(col), Json::Null)]), delete(MARK, _on(page, col))]
}

pub fn col_filled(page: &str, col: &str, image: &Json) -> Vec<Json> {
        listed([col_blank(page, col).into(), col_put(page, col, image)])
}

pub fn col_gone(page: &str, col: &str) -> [Json; 2] {
        [STYLE, MARK].map(|it| delete(it, _on(page, col)))
}

pub fn page_seen(page: &str, names: &[String], dated: Option<&[String]>) -> Vec<Json> {
        let on = || [is("page", Json::word(page))];
        let by: Vec<Json> = on().into_iter().chain(dated.map(|_| cond("!=", "name", ORDER))).collect();
        let skip = dated.unwrap_or(&[]).iter().map(|it| cond("!=", "col", Json::word(it)));
        let own: Vec<Json> = on().into_iter().chain(skip).collect();
        let marks = select(MARK, cols(MARKS.into_iter().skip(1)), own, ["row", "col", "start", "name"]);
        let styles = select(STYLE, cols(STYLES.into_iter().skip(1)), by, ["row", "col", "name"]);
        [pick(1, select(Json::word(page), cols(ided(names)), Vec::new(), ["_id"])), pick(2, marks), pick(3, styles)]
                .into()
}

pub fn page_now(names: &[String]) -> Json {
        [texts(words(names)), seen("1"), seen("2"), seen("3")].into()
}

pub fn page_put(page: &str, names: &[String], image: &Json) -> Vec<Json> {
        let key = [Json::word(page)];
        let [rows, marks, styles] = ["1", "2", "3"].map(|it| image.part(it));
        listed([
                put(key[0].clone(), ided(names).collect(), rows.list().to_vec(), &[]),
                put(MARK, MARKS.map(Json::from).into(), keyed(&key, marks), &[]),
                put(STYLE, STYLES.map(Json::from).into(), keyed(&key, styles), &[]),
        ])
}

pub fn page_gone(page: &str) -> [Json; 2] {
        [STYLE, MARK].map(|it| delete(it, [is("page", Json::word(page))]))
}

pub fn rows_seen(to: u8, page: &str, names: &[Json], on: [Json; 3]) -> Json {
        let names = ided(&[]).chain(names.iter().cloned());
        pick(to, select(Json::word(page), cols(names), [on.into()], ["_id"]))
}

pub fn rows_put(page: &str, names: &[Json], rows: &Json) -> Vec<Json> {
        put(Json::word(page), ided(&[]).chain(names.iter().cloned()).collect(), rows.list().to_vec(), &[])
}

pub fn rows_gone(page: &str, ids: &Json) -> Vec<Json> {
        let on = |key: &'static str| Json::from(of(key, ids));
        let side = |it: &'static str| delete(it, [is("page", Json::word(page)), on("row")]);
        [delete(Json::word(page), [on("_id")]), side(MARK), side(STYLE)].into()
}
