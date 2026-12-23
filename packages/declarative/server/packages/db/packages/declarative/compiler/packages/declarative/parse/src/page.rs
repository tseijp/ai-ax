use crate::cell::{MARKS, log};
use crate::col;
use crate::field::{names_of, rows};
use crate::make::{MARK, STYLE, cols, delete, insert, is, make, node, say, select, shape, texts, update, val};
use crate::scope::{Col, Page, Scope, free, is_same, page};
use crate::stamp::dated;
use crate::whole::STYLES;
use ai_ax_server_db_share::{Json, MUTE, Op};
use alloc::string::String;
use alloc::vec::Vec;

const _SWAP: &str = "_page";

fn _create(page: &str, names: &[String]) -> Json {
        node("create", MUTE, [Json::word(page), texts(names.iter().cloned())])
}

fn _copy(from: Json, to: Json, cols: Vec<Json>, by: Vec<Json>) -> Json {
        node("copy", MUTE, [to, select(from, cols, by, [])])
}

pub(crate) fn add(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let page = free(scope, op.str("page"))?;
        let names = names_of(op.part("names")).unwrap_or_default();
        let out = [_create(&page, &names)].into();
        scope.push(Page { name: page, cols: names.iter().map(|it| Col::plain(it)).collect() });
        Ok(out)
}

pub(crate) fn del(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.name.clone();
        let mut out = Vec::from([shape("drop", [&on])]);
        out.extend([STYLE, MARK].map(|it| delete(it, [is("page", Json::word(&on))])));
        out.push(make(Op::Slide, ["gone", &on].map(Json::word)));
        scope.retain(|it| it.name != on);
        Ok(out)
}

pub(crate) fn rename(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.name.clone();
        let to = String::from(op.str("name"));
        if to == on {
                return Ok(Vec::new());
        }
        let mut out = Vec::new();
        if is_same(&to, &on) {
                out.extend([shape("rename", [&on, _SWAP]), shape("rename", [_SWAP, &to])]);
        }
        if !is_same(&to, &on) {
                out.push(shape("rename", [&on, &free(scope, &to)?]));
        }
        let set = || [["page".into(), val(Json::word(&to))].into()];
        out.extend([STYLE, MARK].map(|it| update(it, set(), [is("page", Json::word(&on))])));
        out.push(make(Op::Slide, ["page", &on, &to].map(Json::word)));
        scope.iter_mut().filter(|it| it.name == on).for_each(|it| it.name.clone_from(&to));
        Ok(out)
}

pub(crate) fn copy(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.clone();
        let to = free(scope, op.str("name"))?;
        let keyed = |table: &'static str, names: &[&'static str]| {
                let cols = [val(Json::word(&to))].into_iter().chain(cols(names[1..].iter().copied())).collect();
                _copy(table.into(), table.into(), cols, [is("page", Json::word(&on.name))].into())
        };
        let all = [cols(["_id"]), cols(on.names())].concat();
        let out = [
                _create(&to, &on.names()),
                _copy(Json::word(&on.name), Json::word(&to), all, Vec::new()),
                keyed(STYLE, &STYLES),
                keyed(MARK, &MARKS),
        ]
        .into();
        scope.push(Page { name: to, cols: on.cols });
        Ok(out)
}

pub(crate) fn import(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let (on, mut names) = (String::from(op.str("page")), names_of(op.part("names")).unwrap_or_default());
        let mut rows = rows(op, names.len())?;
        let is_born = page(scope, &on).is_err() && !op.str("id").is_empty();
        let mut out = if page(scope, &on).is_err() { add(op, scope)? } else { Vec::new() };
        let is_new = |it: &&String| page(scope, &on).is_ok_and(|on| on.col(it).is_err());
        let lack: Vec<String> = names.iter().filter(|_| op.part("grow").is_true()).filter(is_new).cloned().collect();
        for it in lack {
                out.extend(col::add(&Json::map([("page", Json::word(&on)), ("col", it.into())]), scope)?);
        }
        let page = page(scope, &on)?;
        names.iter().try_for_each(|it| page.col(it).map(|_| ()))?;
        dated(op, page, &mut names, &mut rows);
        let made = || [texts(names.iter().cloned()), rows.clone().into()];
        out.extend(is_born.then(|| log(op, ["page".into(), Json::word(&on)], Json::Null, made())));
        out.extend((!rows.is_empty()).then(|| insert(Json::word(&page.name), texts(names), rows)));
        Ok(out)
}

pub(crate) fn absorb(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = op.str("page");
        let is_col = |on: &Page, name: &Json| name.text().is_some_and(|it| on.col(it).is_ok());
        let is_open = page(scope, on).is_ok_and(|on| op.part("names").list().iter().all(|it| is_col(on, it)));
        let made = if is_open { import(op, scope)? } else { Vec::new() };
        Ok(made.into_iter().chain([say(is_open)]).collect())
}
