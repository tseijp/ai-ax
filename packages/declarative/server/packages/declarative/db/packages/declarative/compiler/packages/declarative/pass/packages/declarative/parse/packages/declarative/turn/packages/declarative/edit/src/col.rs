use crate::style::{heads, style, worn};
use ai_ax_server_db_compiler_pass_parse_share::{
        COLS, Col, Json, MARK, Page, STYLE, Scope, cols, cond, each, is, is_same, listed, page, select, shape, slide,
        texts, update, val,
};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{ORDER, col_gone, col_now, col_seen, log};
use alloc::string::String;
use alloc::vec::Vec;

fn _ranked(page: &Page, orders: &[(String, f64)]) -> Vec<Json> {
        orders.iter().map(|it| style(&page.name, &0.0.into(), &it.0, ORDER, it.1.into())).collect()
}

fn _orders(page: &Page, col: &str, before: Option<&str>) -> Vec<(String, f64)> {
        let sorted = page.sorted();
        let Some(before) = before else {
                let last = (0..page.cols.len()).map(|at| page.place(at)).fold(0.0, f64::max);
                let is_ranked = sorted.iter().any(|it| it.order.is_some());
                return if is_ranked { [(col.into(), last + 1.0)].into() } else { Vec::new() };
        };
        let mut names: Vec<String> = sorted.iter().map(|it| it.name.clone()).collect();
        names.insert(names.iter().position(|it| it == before).unwrap_or(names.len()), col.into());
        names.into_iter().enumerate().map(|(at, name)| (name, at as f64 + 1.0)).collect()
}

fn _key(kind: &'static str, page: &str, col: &str) -> [Json; 4] {
        [kind.into(), Json::word(page), Json::Null, Json::word(col)]
}

pub(crate) fn col_made(scope: &mut Scope, on: &str, col: &str, before: &str) -> Result<Vec<Json>, String> {
        let on = page(scope, on)?.clone();
        let col = on.free(col)?;
        if on.cols.len() >= COLS {
                return Err("too many columns".into());
        }
        let before = on.col(before).ok().map(|it| it.name.as_str());
        let orders = _orders(&on, &col, before);
        let mut out = Vec::from([shape("add", [&on.name, &col])]);
        out.extend(_ranked(&on, &orders));
        for page in scope.iter_mut().filter(|it| it.name == on.name) {
                page.cols.push(Col::plain(&col));
                for it in &mut page.cols {
                        it.order = orders.iter().find(|order| order.0 == it.name).map_or(it.order, |it| Some(it.1));
                }
        }
        Ok(out)
}

pub fn col_cut(scope: &mut Scope, on: &str, col: &str) -> Vec<Json> {
        scope.iter_mut().filter(|it| it.name == on).for_each(|it| it.cols.retain(|it| it.name != *col));
        let lose = slide([Json::from("lose"), Json::word(on), Json::word(col)]);
        listed([[shape("cut", [on, col])].into(), col_gone(on, col).into(), [lose].into()])
}

pub fn col_named(scope: &mut Scope, on: &str, col: &str, to: &str) -> Result<Vec<Json>, String> {
        let on = page(scope, on)?.clone();
        let col = &on.col(col)?.name;
        if !is_same(to, col) {
                on.free(to)?;
        }
        let set = || [["col".into(), val(Json::word(to))].into()];
        let mut out = Vec::from([shape("name", [&on.name, col, to])]);
        let spot = || [is("page", Json::word(&on.name)), is("col", Json::word(col))];
        out.extend([STYLE, MARK].map(|it| update(it, set(), spot())));
        out.push(slide(["col", &on.name, col, to].map(Json::word)));
        for page in scope.iter_mut().filter(|it| it.name == on.name) {
                page.cols.iter_mut().filter(|it| it.name == *col).for_each(|it| it.name = to.into());
        }
        Ok(out)
}

pub fn col_next(page: &Page, col: &str) -> Json {
        let sorted = page.sorted();
        let at = sorted.iter().position(|it| it.name == col).unwrap_or(sorted.len());
        sorted.get(at + 1).map_or(Json::Null, |it| Json::word(&it.name))
}

pub(crate) fn add(op: &Json, scope: &mut Scope) -> Result<(Vec<Json>, Json), String> {
        let (mut out, mut names, heads, blank) = (Vec::new(), Vec::new(), heads(op)?, || Vec::new().into());
        for it in each(op.part("col")) {
                let (on, col) = (page(scope, op.str("page"))?, it.text().unwrap_or(""));
                let (on, col) = (on.name.clone(), on.spare(col, ""));
                out.extend(col_made(scope, &on, &col, op.str("before"))?);
                let image = [blank(), blank(), heads.clone(), col_next(page(scope, &on)?, &col)].into();
                out.extend(worn(scope, &on, &col, &image));
                out.push(log(op, _key("col", &on, &col), Json::Null, image));
                names.push(col);
        }
        Ok((out, texts(names)))
}

pub(crate) fn del(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let mut out = Vec::new();
        for it in each(op.part("col")) {
                let on = page(scope, op.str("page"))?.clone();
                let col = &on.col(it.text().unwrap_or(""))?.name;
                let note = log(op, _key("col", &on.name, col), col_now(&col_next(&on, col)), Json::Null);
                out.extend(listed([col_seen(&on.name, col), [note].into(), col_cut(scope, &on.name, col)]));
        }
        Ok(out)
}

pub(crate) fn rename(op: &Json, scope: &mut Scope) -> Result<(Vec<Json>, Json), String> {
        let on = page(scope, op.str("page"))?.clone();
        let col = &on.col(op.str("col"))?.name;
        let to = on.spare(op.str("name"), col);
        let mut out = Vec::new();
        if to != *col {
                out.extend(col_named(scope, &on.name, col, &to)?);
                out.push(log(op, ["name".into(), Json::word(&on.name)], Json::word(col), Json::word(&to)));
        }
        Ok((out, Json::word(&to)))
}

pub(crate) fn blank(op: &Json, scope: &Scope) -> Result<Json, String> {
        let on = page(scope, op.str("page"))?;
        let col = Json::word(&on.col(op.str("col"))?.name);
        let ids = select(Json::word(&on.name), cols(["_id"]), [cond("!=", col.clone(), Json::Null)], ["_id"]);
        let rows = [[Json::Null].into()];
        Ok(op.clone().with("cols", [col]).with("rows", rows).with("on", ids).with("all", true))
}

pub fn col_back(scope: &mut Scope, on: &str, col: &str, image: &Json) -> Result<Vec<Json>, String> {
        let made = col_made(scope, on, col, image.str("3"))?;
        Ok(listed([made, worn(scope, on, col, image)]))
}
