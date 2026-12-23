use crate::book::{Book, Page, Row, What};
use crate::edit::{num, set};
use ai_ax_server_db_share::Json;
use alloc::collections::BTreeMap;
use alloc::string::String;

pub(crate) fn stamp(row: &mut Row, cols: &[u32], op: &Json) {
        let now = op.get("now").and_then(Json::text);
        cols.iter().filter_map(|it| Some((*it, now?.into()))).for_each(|it| _ = row.cells.insert(it.0, it.1));
}

fn _cells(page: &Page, op: &Json) -> Option<BTreeMap<u32, String>> {
        let Some(cells) = op.get("cells") else { return Some(BTreeMap::new()) };
        let Json::Map(cells) = cells else { return None };
        let mut out = BTreeMap::new();
        for (name, value) in cells {
                let (col, text) = (page.col(name)?, value.text().map(String::from));
                out.extend(text.map(|it| (col, it)));
        }
        Some(out)
}

pub(crate) fn row_add(book: &mut Book, op: &Json) -> Option<Json> {
        let at = book.at(op.str("page"))?;
        let cells = _cells(&book.pages[at], op)?;
        let (uid, page, spot) = (book.id(), book.pages[at].uid, num(op, "at"));
        let mut row = Row { uid, cells, ..Row::default() };
        let mut fresh = book.pages[at].stamped(&["updated", "created"]);
        fresh.retain(|it| !row.cells.contains_key(it));
        stamp(&mut row, &fresh, op);
        if spot == 0 {
                let num = book.pages[at].add(row);
                let to = book.pages[at].rows.get(&num).cloned();
                book.log(op.str("id"), page, What::Row { uid, num, from: None, to });
                return Some([[f64::from(num).into()].into()].into());
        }
        book.shift(at, spot, 1);
        book.pages[at].rows.insert(spot, row.clone());
        book.pages[at].last = book.pages[at].last.max(spot);
        book.log(op.str("id"), page, What::Gap { row });
        Some([[f64::from(spot).into()].into()].into())
}

pub(crate) fn row_cut(book: &mut Book, op: &Json, is_clear: bool) -> Option<()> {
        let at = book.at(op.str("page"))?;
        let (page, spot) = (&mut book.pages[at], num(op, "row"));
        let from = page.rows.get(&spot).cloned();
        from.as_ref()?;
        let to = from.clone().filter(|_| is_clear).map(|it| Row { uid: it.uid, styles: it.styles, ..Row::default() });
        set(&mut page.rows, spot, to.clone());
        let (page, uid) = (page.uid, from.as_ref()?.uid);
        book.log(op.str("id"), page, What::Row { uid, num: spot, from, to });
        Some(())
}
