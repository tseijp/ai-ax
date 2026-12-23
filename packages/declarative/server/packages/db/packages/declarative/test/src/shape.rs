use crate::book::{Book, Page, Row, What};
use crate::row::stamp;
use ai_ax_server_db_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

fn _is_name(name: &str) -> bool {
        let head = name.to_ascii_lowercase();
        let is_plain = !name.is_empty() && !name.chars().any(char::is_control);
        is_plain && !["_", "sqlite_", "json_each", "json_tree", "pragma_"].iter().any(|it| head.starts_with(it))
}

fn _strings(op: &Json, key: &str) -> Vec<String> {
        op.part(key).list().iter().filter_map(Json::text).map(String::from).collect()
}

pub(crate) fn col(book: &mut Book, op: &Json, kind: &str) -> Option<()> {
        let (id, at) = (book.id(), book.at(op.str("page"))?);
        let (page, name) = (&mut book.pages[at], op.str("col"));
        if kind == "col.add" {
                let before = page.col(op.str("before"));
                if !_is_name(name) || page.col(name).is_some() || page.cols.len() >= 500 {
                        return None;
                }
                let spot = before.and_then(|col| page.order.iter().position(|it| *it == col));
                page.ranked.extend((!page.ranked.is_empty()).then_some(id));
                page.ranked.extend(spot.iter().flat_map(|_| page.cols.iter().map(|it| it.0).chain([id])));
                page.order.insert(spot.unwrap_or(page.order.len()), id);
                page.cols.push((id, name.into()));
                return Some(());
        }
        let col = page.col(name)?;
        if kind == "col.name" {
                let to = op.str("name");
                let is_free = _is_name(to) && page.col(to).is_none_or(|it| it == col);
                page.cols.iter_mut().filter(|it| is_free && it.0 == col).for_each(|it| it.1 = to.into());
                return is_free.then_some(());
        }
        for row in page.rows.values_mut() {
                row.cells.remove(&col);
                row.marks.remove(&col);
        }
        if kind == "col.del" {
                page.cols.retain(|it| it.0 != col);
                page.order.retain(|it| *it != col);
                page.ranked.remove(&col);
                page.heads.retain(|key, _| key.0 != col);
                page.rows.values_mut().for_each(|it| it.styles.retain(|key, _| key.0 != col));
                let page = page.uid;
                book.forget(page, Some(col));
        }
        Some(())
}

pub(crate) fn page(book: &mut Book, op: &Json, kind: &str) -> Option<()> {
        let (id, found) = (book.id(), book.at(op.str("page")));
        let to = String::from(op.str("name"));
        if kind == "page.add" {
                return (found.is_none() && _is_name(op.str("page")))
                        .then(|| book.pages.push(Page { uid: id, name: op.str("page").into(), ..Page::default() }));
        }
        let at = found?;
        if kind == "page.del" {
                let page = book.pages.remove(at).uid;
                return Some(book.forget(page, None));
        }
        if !_is_name(&to) || book.at(&to).is_some_and(|it| kind == "page.copy" || it != at) {
                return None;
        }
        if kind == "page.name" {
                return Some(book.pages[at].name = to);
        }
        let mut copy = Page { uid: id, name: to, ..book.pages[at].clone() };
        copy.last = copy.rows.keys().max().copied().unwrap_or(0);
        copy.ghosts.clear();
        copy.rows.values_mut().for_each(|it| it.uid = book.id());
        Some(book.pages.push(copy))
}

pub(crate) fn import(book: &mut Book, op: &Json) -> Option<()> {
        let names = _strings(op, "names");
        let is_twice = |at: usize| names[..at].iter().any(|it| it.eq_ignore_ascii_case(&names[at]));
        let is_named = names.iter().all(|it| _is_name(it)) && !(0..names.len()).any(is_twice);
        (names.len() <= 500 && is_named).then_some(())?;
        let is_cell = |it: &Json| *it == Json::Null || it.text().is_some();
        let is_good = |it: &Json| it.list().len() <= names.len() && it.list().iter().all(is_cell);
        op.get("rows")?.list().iter().all(is_good).then_some(())?;
        let at = book.at(op.str("page"));
        if at.is_none() {
                page(book, op, "page.add")?;
                let ids: Vec<u32> = names.iter().map(|_| book.id()).collect();
                let page = book.pages.last_mut()?;
                (page.cols, page.order) = (ids.iter().copied().zip(names.iter().cloned()).collect(), ids);
        }
        let (at, is_born) = (book.at(op.str("page"))?, book.at(op.str("page")) != at);
        let is_new = |it: &&String| op.part("grow").is_true() && book.pages[at].col(it).is_none();
        for it in names.iter().filter(is_new).cloned().collect::<Vec<String>>() {
                col(book, &Json::map([("page", op.part("page").clone()), ("col", it.into())]), "col.add")?;
        }
        let cols: Vec<u32> = names.iter().map(|it| book.pages[at].col(it)).collect::<Option<_>>()?;
        let mut fresh = book.pages[at].stamped(&["updated", "created"]);
        fresh.retain(|it| !cols.contains(it));
        for row in op.get("rows")?.list() {
                let uid = book.id();
                let cells =
                        cols.iter().zip(row.list()).filter_map(|(col, it)| Some((*col, it.text()?.into()))).collect();
                let mut row = Row { uid, cells, ..Row::default() };
                stamp(&mut row, &fresh, op);
                book.pages[at].add(row);
        }
        if is_born {
                let cell = |it: &Json| it.text().map(String::from);
                let text = |row: &Json| (0..names.len()).map(|at| row.list().get(at).and_then(cell)).collect();
                let rows = op.part("rows").list().iter().map(text).collect();
                let page = book.pages[at].uid;
                book.log(op.str("id"), page, What::Page { names, rows, kept: None });
        }
        Some(())
}
