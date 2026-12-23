use crate::birth::born;
use crate::book::{Book, Page, Row, What};
use crate::dated::Dated;
use alloc::string::String;

fn _cell(page: &mut Page, what: &What, is_redo: bool) -> Option<()> {
        let What::Cell { row, col, from, to } = what else { return None };
        let (now, next) = if is_redo { (from, to) } else { (to, from) };
        let num = page.num_of(*row)?;
        page.cols.iter().find(|it| it.0 == *col)?;
        let row = page.rows.get_mut(&num)?;
        if (row.cells.get(col), row.marks.get(col).cloned().unwrap_or_default()) != (now.0.as_ref(), now.1.clone()) {
                return None;
        }
        row.cells.remove(col);
        row.marks.remove(col);
        next.0.iter().for_each(|it| _ = row.cells.insert(*col, it.clone()));
        if !next.1.is_empty() {
                row.marks.insert(*col, next.1.clone());
        }
        Some(())
}

fn _style(page: &mut Page, what: &What, is_redo: bool) -> Option<()> {
        let What::Style { row, col, name, from, to } = what else { return None };
        let (now, next) = if is_redo { (from, to) } else { (to, from) };
        page.cols.iter().find(|it| it.0 == *col)?;
        let num = page.num_of(*row);
        let map = if *row == 0 { &mut page.heads } else { &mut page.rows.get_mut(&num?)?.styles };
        let key: (u32, String) = (*col, name.clone());
        if map.get(&key) != now.as_ref() {
                return None;
        }
        map.remove(&key);
        next.iter().for_each(|it| _ = map.insert(key.clone(), it.clone()));
        Some(())
}

fn _row(page: &mut Page, what: &mut What, is_redo: bool, dated: &Dated) -> Option<()> {
        let What::Row { uid, num, from, to } = what else { return None };
        let (now, next) = if is_redo { (from, to) } else { (to, from) };
        let is_same = match (page.rows.get(num), now) {
                (Some(left), Some(right)) => left.is_like(right, page, dated),
                (left, right) => left.is_none() && right.is_none(),
        };
        if !is_same || page.ghosts.iter().any(|it| it.1 == *uid) {
                return None;
        }
        let next = next.as_ref().map(|it| it.fit(page));
        *uid = page.rows.remove(num).map_or(*uid, |it| it.uid);
        if let Some(it) = next {
                page.rows.insert(*num, Row { uid: *uid, ..it });
                page.last = page.last.max(*num);
        }
        Some(())
}

fn _gap(book: &mut Book, at: usize, row: &Row, is_redo: bool, dated: &Dated) -> Option<()> {
        if is_redo {
                return book.raise(at, row);
        }
        let page = &book.pages[at];
        let num = page.num_of(row.uid)?;
        page.rows.get(&num)?.is_like(row, page, dated).then_some(())?;
        book.bury(at, num);
        Some(())
}

fn _apply(book: &mut Book, nth: usize, is_redo: bool, dated: &Dated) -> Option<()> {
        let entry = book.held[nth].clone();
        if let What::Page { .. } = &entry.what {
                book.held[nth] = born(book, &entry, is_redo)?;
                return Some(());
        }
        let at = book.pages.iter().position(|it| it.uid == entry.page)?;
        match &entry.what {
                What::Cell { .. } => _cell(&mut book.pages[at], &entry.what, is_redo),
                What::Style { .. } => _style(&mut book.pages[at], &entry.what, is_redo),
                What::Gap { row } => _gap(book, at, row, is_redo, dated),
                _ => _row(&mut book.pages[at], &mut book.held[nth].what, is_redo, dated),
        }
}

pub(crate) fn turn(book: &mut Book, user: &str, is_redo: bool) -> Option<bool> {
        let list = &mut book.users.entry(user.into()).or_default()[usize::from(is_redo)];
        let nth = list.last().map(|it| it.nth)?;
        let at = list.iter().rposition(|it| it.nth != nth).map_or(0, |it| it + 1);
        let mut held = list.split_off(at);
        held.reverse();
        let (rest, dated) = (book.clone(), book.dated());
        book.held = held;
        if !(0..book.held.len()).all(|it| _apply(book, it, is_redo, &dated).is_some()) {
                *book = rest;
                return Some(false);
        }
        let held = core::mem::take(&mut book.held);
        book.users.entry(user.into()).or_default()[usize::from(!is_redo)].extend(held);
        Some(true)
}
