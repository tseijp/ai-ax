use crate::book::{Book, Mark, What};
use crate::raw::raw;
use crate::row::{row_add, row_cut, stamp};
use crate::shape::{col, import, page};
use ai_ax_server_db_share::Json;
use alloc::collections::BTreeMap;
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) fn num(op: &Json, key: &str) -> u32 {
        op.get(key).and_then(Json::num).unwrap_or(0.0) as u32
}

fn _marks(op: &Json, long: u32) -> Vec<Mark> {
        let part = |it: &Json, at: &str| it.str(at).into();
        let mut out: Vec<Mark> = Vec::new();
        for it in op.part("marks").list() {
                let mark: Mark = (num(it, "0"), num(it, "1").min(long), part(it, "2"), part(it, "3"));
                out.retain(|old| mark.0 >= mark.1 || (old.0, &old.2) != (mark.0, &mark.2));
                out.extend((mark.0 < mark.1).then_some(mark));
        }
        out.sort_by(|left, right| (left.0, &left.2).cmp(&(right.0, &right.2)));
        out
}

pub(crate) fn set<K: Ord, V>(map: &mut BTreeMap<K, V>, key: K, value: Option<V>) -> Option<V> {
        if let Some(value) = value { map.insert(key, value) } else { map.remove(&key) }
}

fn _cell(book: &mut Book, op: &Json) -> Option<()> {
        let at = book.at(op.str("page"))?;
        let page = &mut book.pages[at];
        let col = page.col(op.str("col"))?;
        let fresh = page.stamped(&["updated"]).into_iter().filter(|it| *it != col).collect::<Vec<u32>>();
        let row = page.rows.get_mut(&num(op, "row"))?;
        let value = op.get("text").and_then(Json::text).map(String::from);
        let marks = _marks(op, value.as_ref().map_or(0, |it| it.encode_utf16().count() as u32));
        let old = set(&mut row.cells, col, value.clone());
        let was = set(&mut row.marks, col, Some(marks.clone()).filter(|it| !it.is_empty())).unwrap_or_default();
        stamp(row, &fresh, op);
        let what = What::Cell { row: row.uid, col, from: (old, was), to: (value, marks) };
        let uid = page.uid;
        book.log(op.str("id"), uid, what);
        Some(())
}

fn _style(book: &mut Book, op: &Json) -> Option<()> {
        let at = book.at(op.str("page"))?;
        let page = &mut book.pages[at];
        let (col, name) = (page.col(op.str("col"))?, String::from(op.str("name")));
        let value = op.get("value").and_then(Json::text).map(String::from);
        let row = num(op, "row");
        let (uid, map) = match page.rows.get_mut(&row) {
                Some(it) if row > 0 => (it.uid, &mut it.styles),
                _ if row > 0 => return None,
                _ => (0, &mut page.heads),
        };
        let old = set(map, (col, name.clone()), value.clone());
        let page = page.uid;
        book.log(op.str("id"), page, What::Style { row: uid, col, name, from: old, to: value });
        Some(())
}

fn _meta(book: &mut Book, op: &Json) -> Option<()> {
        let Some(Json::Map(patch)) = op.get("patch") else { return None };
        for (key, value) in patch {
                let key = [op.str("under"), key].concat();
                (!key.is_empty()).then_some(())?;
                set(&mut book.meta, key, value.text().map(String::from));
        }
        Some(())
}

pub(crate) fn edit(book: &mut Book, op: &Json) -> Option<Json> {
        match op.str("type") {
                "cell" => _cell(book, op).map(|()| Json::Null),
                "style" => _style(book, op).map(|()| Json::Null),
                "row.add" => row_add(book, op),
                "row.del" => row_cut(book, op, false).map(|()| Json::Null),
                "row.clear" => row_cut(book, op, true).map(|()| Json::Null),
                "exec" => raw(book, op),
                "import" => import(book, op).map(|()| Json::Null),
                "meta" => _meta(book, op).map(|()| Json::Null),
                kind if kind.starts_with("col") => col(book, op, kind).map(|()| Json::Null),
                kind => page(book, op, kind).map(|()| Json::Null),
        }
}
