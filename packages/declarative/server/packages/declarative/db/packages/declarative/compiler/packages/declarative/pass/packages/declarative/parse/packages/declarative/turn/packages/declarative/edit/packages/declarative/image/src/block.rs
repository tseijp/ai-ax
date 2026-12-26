use crate::image::{put, rows_seen};
use crate::spot::keyed;
use crate::whole::{lasting, of, words};
use ai_ax_server_db_compiler_pass_parse_share::put as set;
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, MUTE, Op, Page, STYLE, STYLES, any, cols, delete, is, listed, node, pick, seen, select,
        texts,
};
use alloc::string::String;
use alloc::vec::Vec;

const _ID: &str = "_id";

pub(crate) fn marked(page: &str, names: &[Json], ids: &Json) -> [Json; 3] {
        let on = names.iter().map(|it| is("col", it.clone())).collect();
        [is("page", Json::word(page)), of("row", ids).into(), any(on)]
}

pub fn block_blank(page: &str, names: &[Json], ids: &Json) -> Json {
        delete(MARK, marked(page, names, ids))
}

pub fn block_worn(page: &str, [was, marks]: [Json; 2], now: Json, names: &Json) -> [Json; 2] {
        let heads = texts(MARKS.into_iter().skip(1));
        [
                set(7, Op::Wear, [was, now, names.clone(), marks]),
                node("pour", MUTE, [MARK.into(), Json::word(page), heads, seen("7")]),
        ]
}

pub fn block_seen(to: u8, page: &str, names: &[Json], ids: &Json) -> [Json; 2] {
        let marks = cols(MARKS.into_iter().skip(1));
        let marks = select(MARK, marks, marked(page, names, ids), ["row", "col", "start", "name"]);
        [rows_seen(to, page, names, of(_ID, ids)), pick(to + 1, marks)]
}

pub fn block_put(page: &str, [names, rows, marks, styles]: [&Json; 4]) -> Vec<Json> {
        let on = Json::word(page);
        let own = [&[_ID.into()], names.list()].concat();
        listed([
                put(on.clone(), own, rows.list().to_vec(), &[_ID]),
                [block_blank(page, names.list(), rows)].into(),
                put(MARK, MARKS.map(Json::from).into(), keyed(core::slice::from_ref(&on), marks), &[]),
                put(STYLE, STYLES.map(Json::from).into(), keyed(&[on], styles), &[]),
        ])
}

pub fn rows_whole(to: u8, page: &Page, names: &[String], ids: &Json) -> [Json; 3] {
        let names: Vec<Json> = words(names).collect();
        let on = || [is("page", Json::word(&page.name)), of("row", ids).into()];
        let marks = select(MARK, cols(MARKS.into_iter().skip(1)), on(), ["row", "col", "start", "name"]);
        let styles = select(STYLE, cols(STYLES.into_iter().skip(1)), on(), ["row", "col", "name"]);
        [rows_seen(to, &page.name, &names, of(_ID, ids)), pick(to + 1, marks), pick(to + 2, styles)]
}

pub fn rows_fitted(page: &Page, names: &[Json], rows: &[Json]) -> Json {
        let find = |it: String| names.iter().position(|on| on.text() == Some(&it)).map(|it| it + 1);
        let spots: Vec<Option<usize>> = [Some(0)].into_iter().chain(lasting(page).into_iter().map(find)).collect();
        let cell = |row: &Json, at: &Option<usize>| at.and_then(|it| row.list().get(it)).cloned().unwrap_or_default();
        rows.iter().map(|row| Json::List(spots.iter().map(|at| cell(row, at)).collect())).collect::<Vec<Json>>().into()
}
