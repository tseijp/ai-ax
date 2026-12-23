use crate::cell::{MARKS, keyed, ranked};
use crate::make::{MARK, STYLE, cols, delete, insert, is, pick, seen, select, texts};
use crate::scope::Page;
use crate::stamp::is_dated;
use ai_ax_server_db_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const STYLES: [&str; 5] = ["page", "row", "col", "name", "value"];

pub(crate) fn spot(page: &str, row: &Json) -> [Json; 2] {
        [is("page", Json::word(page)), is("row", row.clone())]
}

pub(crate) fn words(names: &[String]) -> impl Iterator<Item = Json> {
        names.iter().map(|it| Json::word(it))
}

pub(crate) fn ided(names: &[String]) -> impl Iterator<Item = Json> {
        core::iter::once("_id".into()).chain(words(names))
}

pub(crate) fn row_seen(page: &str, row: &Json, names: &[String]) -> [Json; 3] {
        [
                pick(1, select(Json::word(page), cols(ided(names)), [is("_id", row.clone())], [])),
                pick(2, select(MARK, cols(MARKS.into_iter().skip(2)), spot(page, row), ["col", "start", "name"])),
                pick(3, select(STYLE, cols(STYLES.into_iter().skip(2)), spot(page, row), ["col", "name"])),
        ]
}

pub(crate) fn now(names: &[String]) -> Json {
        [texts(words(names)), seen("1.0"), seen("2"), seen("3")].into()
}

pub(crate) fn none(names: &[String]) -> Json {
        [texts(words(names)), Json::Null, Vec::new().into(), Vec::new().into()].into()
}

pub(crate) fn made(names: &[String], id: Json, cells: &[Json], styles: Json) -> Json {
        [texts(words(names)), [&[id], cells].concat().into(), Vec::new().into(), styles].into()
}

pub(crate) fn gone(page: &str, row: &Json) -> [Json; 3] {
        [
                delete(Json::word(page), [is("_id", row.clone())]),
                delete(MARK, spot(page, row)),
                delete(STYLE, spot(page, row)),
        ]
}

pub(crate) fn filled(on: &str, row: &Json, value: &Json) -> Vec<Json> {
        let [names, cells, marks, styles] = value.list() else { return Vec::new() };
        let key = [Json::word(on), row.clone()];
        let mut out = Vec::new();
        if cells.is_true() {
                out.push(insert(key[0].clone(), texts([&["_id".into()], names.list()].concat()), [cells.clone()]));
        }
        if marks.is_true() {
                out.push(insert(MARK, texts(MARKS), keyed(&key, marks)));
        }
        if styles.is_true() {
                out.push(insert(STYLE, texts(STYLES), keyed(&key, styles)));
        }
        out
}

pub(crate) fn fitted(value: &Json, page: &Page, row: &Json) -> Json {
        let [names, cells, marks, styles] = value.list() else { return value.clone() };
        let find = |name: &String| names.list().iter().position(|it| it.text() == Some(name));
        let cell = |at: usize| cells.list().get(at + 1).cloned().unwrap_or_default();
        let all = page.names();
        let moved = all.iter().map(|it| find(it).map_or(Json::Null, cell));
        let is_on = |it: &&Json| it.get("0").and_then(Json::text).is_some_and(|col| page.col(col).is_ok());
        let kept = |rows: &Json| ranked(rows.list().iter().filter(is_on).cloned().collect());
        let whole = || Json::List([row.clone()].into_iter().chain(moved).collect());
        let cells = if cells.is_true() { whole() } else { Json::Null };
        [texts(all), cells, kept(marks), kept(styles)].into()
}

pub(crate) fn lasting(page: &Page) -> Vec<String> {
        page.cols.iter().filter(|it| !is_dated(it)).map(|it| it.name.clone()).collect()
}

pub(crate) fn plain(value: Json, page: &Page) -> Json {
        let [_, cells, marks, styles] = value.list() else { return value };
        let is_kept = |at: usize| at == 0 || !is_dated(&page.cols[at - 1]);
        let kept = cells.list().iter().enumerate().filter(|it| is_kept(it.0)).map(|it| it.1.clone()).collect();
        let cells = if cells.is_true() { Json::List(kept) } else { Json::Null };
        [texts(lasting(page)), cells, marks.clone(), styles.clone()].into()
}
