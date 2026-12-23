use crate::book::{Book, Entry, Row, What};
use alloc::vec::Vec;

pub(crate) fn born(book: &mut Book, entry: &Entry, is_redo: bool) -> Option<Entry> {
        let What::Page { names, rows, kept } = &entry.what else { return None };
        let what = |kept| What::Page { names: names.clone(), rows: rows.clone(), kept };
        let made = |kept| Entry { what: what(kept), ..entry.clone() };
        if is_redo {
                let page = kept.clone().filter(|it| book.at(&it.name).is_none())?;
                book.pages.push(page);
                return Some(made(None));
        }
        let at = book.pages.iter().position(|it| it.uid == entry.page)?;
        let page = &book.pages[at];
        let cells = |it: &Row| page.cols.iter().map(|col| it.cells.get(&col.0).cloned()).collect::<Vec<_>>();
        let is_bare = page.rows.values().all(|it| it.marks.is_empty() && it.styles.is_empty());
        let is_tidy = page.heads.is_empty() && page.ranked.is_empty();
        let is_named = page.cols.iter().map(|it| &it.1).eq(names);
        let is_full = page.rows.keys().copied().eq(1..=rows.len() as u32);
        let is_same = is_full && page.rows.values().map(cells).eq(rows.clone());
        (is_bare && is_tidy && is_named && is_same).then_some(())?;
        let mut page = book.pages.remove(at);
        page.last = rows.len() as u32;
        Some(made(Some(page)))
}
