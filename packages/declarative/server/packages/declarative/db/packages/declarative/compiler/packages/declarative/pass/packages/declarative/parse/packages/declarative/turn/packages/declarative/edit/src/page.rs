use crate::block::grown;
use crate::row::suited;
use crate::style::kinds;
use ai_ax_server_db_compiler_pass_parse_share::{
        Col, Json, MARK, MARKS, MUTE, Page, STYLE, STYLES, Scope, cols, free, is, is_same, listed, names_of, node,
        page, rows, say, seen, select, shape, slide, spare, texts, update, val,
};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{
        dated, log, page_gone, page_now, page_put, page_seen, rows_seen,
};
use alloc::string::String;
use alloc::vec::Vec;

const _SWAP: &str = "_page";

fn _key(kind: &'static str, page: &str) -> [Json; 2] {
        [kind.into(), Json::word(page)]
}

pub(crate) fn page_made(scope: &mut Scope, on: &str, names: Vec<String>) -> Result<Vec<Json>, String> {
        let on = free(scope, on)?;
        let made = node("create", MUTE, [Json::word(&on), texts(names.iter().cloned())]);
        scope.push(Page { name: on, cols: names.iter().map(|it| Col::plain(it)).collect() });
        Ok([made].into())
}

pub fn page_cut(scope: &mut Scope, on: &str) -> Vec<Json> {
        scope.retain(|it| it.name != on);
        listed([[shape("drop", [on])].into(), page_gone(on).into(), [slide(["lose", on].map(Json::word))].into()])
}

pub fn page_named(scope: &mut Scope, on: &str, to: &str) -> Result<Vec<Json>, String> {
        let on = page(scope, on)?.name.clone();
        let mut out = if is_same(to, &on) {
                Vec::from([shape("rename", [&on, _SWAP]), shape("rename", [_SWAP, to])])
        } else {
                Vec::from([shape("rename", [&on, &free(scope, to)?])])
        };
        let set = || [["page".into(), val(Json::word(to))].into()];
        out.extend([STYLE, MARK].map(|it| update(it, set(), [is("page", Json::word(&on))])));
        out.push(slide(["page", &on, to].map(Json::word)));
        scope.iter_mut().filter(|it| it.name == on).for_each(|it| it.name = to.into());
        Ok(out)
}

pub(crate) fn add(op: &Json, scope: &mut Scope) -> Result<(Vec<Json>, Json), String> {
        let names = names_of(op.part("names")).unwrap_or_default();
        let blank = || Vec::new().into();
        let image = [texts(names.iter().cloned()), blank(), blank(), blank()];
        let on = spare(scope, op.str("page"), "");
        let note = log(op, _key("page", &on), Json::Null, image);
        Ok((listed([page_made(scope, &on, names)?, [note].into()]), Json::word(&on)))
}

pub(crate) fn del(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.clone();
        let note = log(op, _key("page", &on.name), page_now(&on.names()), Json::Null);
        Ok(listed([page_seen(&on.name, &on.names(), None), [note].into(), page_cut(scope, &on.name)]))
}

pub(crate) fn rename(op: &Json, scope: &mut Scope) -> Result<(Vec<Json>, Json), String> {
        let on = page(scope, op.str("page"))?.name.clone();
        let to = spare(scope, op.str("name"), &on);
        let mut out = Vec::new();
        if to != on {
                out.extend(page_named(scope, &on, &to)?);
                out.push(log(op, _key("title", &to), Json::word(&on), Json::word(&to)));
        }
        Ok((out, Json::word(&to)))
}

pub(crate) fn copy(op: &Json, scope: &mut Scope) -> Result<(Vec<Json>, Json), String> {
        let on = page(scope, op.str("page"))?.clone();
        let (to, is_bare) = (spare(scope, op.str("name"), ""), op.part("bare").is_true());
        let copied = |from: Json, to: Json, cols: Vec<Json>, by: Vec<Json>| {
                node("copy", MUTE, [to, select(from, cols, by, [])])
        };
        let keyed = |table: &'static str, names: &[&'static str]| {
                let cols = [val(Json::word(&to))].into_iter().chain(cols(names[1..].iter().copied())).collect();
                let by = [is("page", Json::word(&on.name))].into_iter().chain(is_bare.then(|| is("row", 0.0)));
                copied(table.into(), table.into(), cols, by.collect())
        };
        let all = [cols(["_id"]), cols(on.names())].concat();
        let mut out = page_made(scope, &to, on.names())?;
        out.push(slide(["copy", &on.name, &to].map(Json::word)));
        out.extend((!is_bare).then(|| copied(Json::word(&on.name), Json::word(&to), all, Vec::new())));
        out.extend([keyed(STYLE, &STYLES), keyed(MARK, &MARKS)]);
        out.extend(page_seen(&to, &on.names(), None));
        out.push(log(op, _key("page", &to), Json::Null, page_now(&on.names())));
        scope.iter_mut().filter(|it| it.name == to).for_each(|it| it.cols.clone_from(&on.cols));
        Ok((out, Json::word(&to)))
}

pub(crate) fn import(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let (on, given) = (op.str("page"), names_of(op.part("names")).unwrap_or_default());
        let mut rows = rows(op, given.len())?;
        let mut out = if page(scope, on).is_err() { add(op, scope)?.0 } else { Vec::new() };
        let (more, mut names) = grown(op, scope, &given)?;
        out.extend(more);
        let page = page(scope, on)?;
        rows = suited(op, page, &names, rows)?;
        dated(op, page, &mut names, &mut rows);
        if rows.is_empty() {
                return Ok(out);
        }
        let cols = texts(names);
        let made = [cols.clone(), seen("1")];
        let look = rows_seen(1, &page.name, cols.list(), ["late".into(), "_id".into(), (rows.len() as f64).into()]);
        out.push(node("insert", MUTE, [Json::word(&page.name), cols, rows.into(), Json::Null]));
        out.push(look);
        out.push(log(op, _key("rows", &page.name), Json::Null, made));
        Ok(out)
}

pub(crate) fn absorb(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = op.str("page");
        let is_col = |on: &Page, name: &Json| name.text().is_some_and(|it| on.col(it).is_ok());
        let is_open = page(scope, on).is_ok_and(|on| op.part("names").list().iter().all(|it| is_col(on, it)));
        let own = Json::clone(op).with("id", "none");
        let made = if is_open { import(&own, scope)? } else { Vec::new() };
        Ok(listed([made, [say(is_open)].into()]))
}

pub fn page_back(scope: &mut Scope, on: &str, image: &Json) -> Result<Vec<Json>, String> {
        let names = names_of(image.part("0")).unwrap_or_default();
        let made = page_made(scope, on, names.clone())?;
        kinds(scope, on, image.part("3").list());
        Ok(listed([made, page_put(on, &names, image)]))
}
