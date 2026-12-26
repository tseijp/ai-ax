use ai_ax_server_db_compiler_pass_parse_share::{
        FAR, Json, MARK, MARKS, Page, STYLE, STYLES, Scope, any, cols, cond, count, each, is, page, pick, say, seen,
        select,
};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) const ID: &str = "_id";

pub(crate) fn known(op: &Json, key: &str, page: &Page) -> Vec<String> {
        let found = op.part(key).list().iter().filter_map(|it| page.col(it.text()?).ok());
        found.map(|it| it.name.clone()).collect()
}

fn _of(rows: &Json) -> Json {
        let ids = each(rows).iter().map(|it| [it.clone()].into()).collect::<Vec<Json>>();
        ["of".into(), ID.into(), ids.into()].into()
}

fn _filter(op: &Json, page: &Page) -> Vec<Json> {
        let mut out = Vec::new();
        for (key, cmp) in [("below", "<"), ("equal", "=")] {
                let [Json::Text(name), to] = op.part(key).list() else { continue };
                let found = if name == ID { Some(ID) } else { page.col(name).ok().map(|it| it.name.as_str()) };
                let is_blank = key == "equal" && !to.is_true();
                let blank = |it: &str| any(["".into(), Json::Null].map(|to| cond("=", Json::word(it), to)).into());
                out.extend(found.map(|it| if is_blank { blank(it) } else { cond(cmp, Json::word(it), to.clone()) }));
        }
        if let Some(text) = op.part("search").text().filter(|it| !it.is_empty()) {
                let text = text.to_ascii_lowercase();
                let has = |it| cond("has", it, Json::word(&text));
                let scan = if *op.part("scan") == Json::Null { page.names() } else { known(op, "scan", page) };
                out.push(any(scan.into_iter().map(has).collect()));
        }
        let keep = Some(op.part("keep")).filter(|it| it.is_true() && !matches!(it, Json::List(all) if all.is_empty()));
        out.into_iter().map(|it| keep.map_or(it.clone(), |rows| any([it, _of(rows)].into()))).collect()
}

pub(crate) fn by<'a>(op: &Json, page: &'a Page) -> (Option<&'a str>, bool) {
        let col = op.part("by").text().and_then(|it| page.col(it).ok()).map(|it| it.name.as_str());
        (col, col.is_some() || op.part("desc").is_true() || !_filter(op, page).is_empty())
}

pub(crate) fn rows(op: &Json, page: &Page, names: &[Json]) -> Json {
        let ((col, is_sorted), to) = (by(op, page), op.part("to").num());
        let is_desc = op.part("desc").is_true();
        let [skip, top] = [count(op, "skip", 0.0), count(op, "top", 0.0)];
        let [skip, top] = [skip, if is_sorted { 0.0 } else { top }];
        let mut by = _filter(op, page);
        by.extend((top > 0.0).then(|| cond(">=", ID, top)));
        by.extend(to.filter(|_| !is_sorted).map(|it| cond("<=", ID, it)));
        let mut order: Vec<Json> = Vec::new();
        order.extend(col.map(|it| [Json::word(it), true.into(), is_desc.into()].into()));
        order.push([ID.into(), false.into(), (is_desc && col.is_none()).into()].into());
        let limit = to.map_or(count(op, "size", 1.0), |it| if is_sorted { (it - skip + 1.0).max(0.0) } else { FAR });
        let cols = cols(names.iter().cloned()).into();
        [cols, Json::word(&page.name), by.into(), order.into(), limit.into(), skip.into()].into()
}

fn _known(view: &Json, page: &Page) -> Result<(), String> {
        let names = [view.part("by"), view.part("equal").part("0")].into_iter().chain(view.part("scan").list());
        let mut names = names.filter_map(Json::text).filter(|it| *it != ID && !it.is_empty());
        names.try_for_each(|it| page.col(it).map(|_| ()))
}

pub fn spots(op: &Json, scope: &Scope) -> Result<Json, String> {
        let page = page(scope, op.str("page"))?;
        let (view, from, is_block) = (op.part("view"), count(op, "row", 0.0), op.str("type") == "cells");
        let is_row = matches!(op.part("row"), Json::List(_)) || (from > 0.0 && !is_block);
        if is_row {
                return Ok(select(Json::word(&page.name), cols([ID]), [_of(op.part("row"))], [ID]));
        }
        let is_aimed = || ["to", "top", "equal", "search"].iter().any(|it| view.part(it).is_true());
        if op.str("type") == "row.del" && !is_aimed() {
                return Err("no rows chosen (give row, or view with equal, search, top or to)".into());
        }
        _known(view, page)?;
        let size = if is_block { op.part("rows").list().len() as f64 } else { FAR };
        let sized = view.clone().with("size", size);
        if !is_block || *view.part("to") != Json::Null {
                return Ok(rows(&sized, page, &[ID.into()]));
        }
        let top = if from > 0.0 { from } else { count(view, "top", FAR) };
        Ok(rows(&sized.with("top", top), page, &[ID.into()]))
}

pub(crate) fn read(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let (page, view) = (page(scope, op.str("page"))?, op.part("view"));
        let name = |it: &Json| page.col(it.text().unwrap_or("")).map(|it| Json::word(&it.name));
        let names = op.part("cols").list().iter().map(name).collect::<Result<Vec<Json>, String>>()?;
        let all = [&[ID.into()], &names[..]].concat();
        let within = || {
                let on = any(names.iter().map(|it| is("col", it.clone())).collect());
                [is("page", Json::word(&page.name)), cond("in", "row", rows(view, page, &all[..1])), on]
        };
        let styles = select(STYLE, cols(STYLES.into_iter().skip(1)), within(), ["row", "col", "name"]);
        let marks = select(MARK, cols(MARKS.into_iter().skip(1)), within(), ["row", "col", "start", "name"]);
        let made = Json::map([
                ("cols", names.clone().into()),
                ("rows", seen("1")),
                ("styles", seen("2")),
                ("marks", seen("3")),
        ]);
        Ok([pick(1, rows(view, page, &all)), pick(2, styles), pick(3, marks), say(made)].into())
}

pub(crate) fn seat(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let all = op.part("view").clone().with("to", Json::Null).with("top", 0.0);
        let at = [rows(&all, page, &[ID.into()]), op.part("row").clone(), "seat".into()].into();
        Ok([pick(1, at), say(seen("1.0.0"))].into())
}

pub(crate) fn last(op: &Json, page: &Page) -> Json {
        if by(op, page).1 {
                return select(Json::word(&page.name), [["last".into(), ID.into()].into()], _filter(op, page), []);
        }
        let down: Json = [[ID.into(), false.into(), true.into()].into()].into();
        [cols([ID]).into(), Json::word(&page.name), Json::from([]), down, count(op, "size", 1.0).into(), 0.0.into()]
                .into()
}
