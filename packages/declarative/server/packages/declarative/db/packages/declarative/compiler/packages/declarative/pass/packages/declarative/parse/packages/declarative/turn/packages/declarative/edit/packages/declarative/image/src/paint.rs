use crate::block::marked;
use crate::image::{put, rows_seen};
use crate::spot::keyed;
use crate::whole::of;
use ai_ax_server_db_compiler_pass_parse_share::put as set;
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, MUTE, Op, STYLE, STYLES, cols, delete, is, node, pick, seen, select, texts,
};
use alloc::vec::Vec;

fn _side(key: &Json) -> (&'static str, Vec<&'static str>) {
        if key.part("5").is_true() { (MARK, MARKS[1..].into()) } else { (STYLE, STYLES[1..].into()) }
}

fn _within(key: &Json, [names, ids]: [&Json; 2]) -> Vec<Json> {
        let name = key.part("4");
        let on = marked(key.str("1"), names.list(), ids).into_iter();
        on.chain(name.is_true().then(|| is("name", name.clone()))).collect()
}

pub fn paint_seen(to: u8, key: &Json, sides: [&Json; 2]) -> Json {
        let (table, heads) = _side(key);
        pick(to, select(table, cols(heads), _within(key, sides), ["row", "col", "name"]))
}

pub fn paint_put(key: &Json, [names, ids, rows]: [&Json; 3]) -> Vec<Json> {
        let ((table, heads), page) = (_side(key), Json::word(key.str("1")));
        let heads = ["page"].into_iter().chain(heads).map(Json::from).collect();
        [delete(table, _within(key, [names, ids]))]
                .into_iter()
                .chain(put(table, heads, keyed(&[page], rows), &[]))
                .collect()
}

pub fn dressed(key: &Json, ids: &Json, looks: &Json, size: f64) -> [Json; 2] {
        let ((table, heads), page) = (_side(key), Json::word(key.str("1")));
        let made = set(8, Op::Seat, [ids.clone(), looks.clone(), size.into()]);
        [made, node("pour", MUTE, [table.into(), page, texts(heads), seen("8")])]
}

pub fn painted(key: &Json, [names, ids]: [&Json; 2], value: &Json) -> [Json; 3] {
        let ((table, heads), page, is_text) = (_side(key), key.str("1"), key.part("5"));
        let cells = if is_text.is_true() { names.list() } else { &[] };
        let tail: Json = [key.part("4").clone(), value.clone()].into();
        [
                rows_seen(3, page, cells, of("_id", ids)),
                set(4, Op::Spread, [seen("3"), names.clone(), is_text.clone(), tail]),
                node("pour", MUTE, [table.into(), Json::word(page), texts(heads), seen("4")]),
        ]
}
