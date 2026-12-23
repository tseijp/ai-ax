use crate::field::COLS;
use crate::make::{MARK, STYLE, cond, delete, is, make, shape, style, update, val};
use crate::scope::{Col, Page, Scope, is_same, page};
use ai_ax_server_db_share::{Json, Op};
use alloc::string::String;
use alloc::vec::Vec;

fn _spot(page: &str, col: &str) -> [Json; 2] {
        [is("page", Json::word(page)), is("col", Json::word(col))]
}

fn _ranked(page: &Page, orders: &[(String, f64)]) -> Vec<Json> {
        orders.iter().map(|it| style(&page.name, &0.0.into(), &it.0, "order", it.1.into())).collect()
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

pub(crate) fn add(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.clone();
        let col = on.free(op.str("col"))?;
        if on.cols.len() >= COLS {
                return Err("too many columns".into());
        }
        let before = on.col(op.str("before")).ok().map(|it| it.name.as_str());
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

pub(crate) fn del(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.clone();
        let col = &on.col(op.str("col"))?.name;
        let mut out = Vec::from([shape("cut", [&on.name, col])]);
        out.extend([STYLE, MARK].map(|it| delete(it, _spot(&on.name, col))));
        out.push(make(Op::Slide, ["gone", &on.name, col].map(Json::word)));
        scope.iter_mut().filter(|it| it.name == on.name).for_each(|it| it.cols.retain(|it| it.name != *col));
        Ok(out)
}

pub(crate) fn rename(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?.clone();
        let (col, to) = (&on.col(op.str("col"))?.name, String::from(op.str("name")));
        if !is_same(&to, col) {
                on.free(&to)?;
        }
        if to == *col {
                return Ok(Vec::new());
        }
        let set = || [["col".into(), val(Json::word(&to))].into()];
        let mut out = Vec::from([shape("name", [&on.name, col, &to])]);
        out.extend([STYLE, MARK].map(|it| update(it, set(), _spot(&on.name, col))));
        out.push(make(Op::Slide, ["col", &on.name, col, &to].map(Json::word)));
        for page in scope.iter_mut().filter(|it| it.name == on.name) {
                page.cols.iter_mut().filter(|it| it.name == *col).for_each(|it| it.name.clone_from(&to));
        }
        Ok(out)
}

pub(crate) fn clear(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let on = page(scope, op.str("page"))?;
        let col = on.col(op.str("col"))?.name.as_str();
        let set = [[Json::word(col), val(Json::Null)].into()];
        let bare = update(Json::word(&on.name), set, [cond("!=", Json::word(col), Json::Null)]);
        Ok([bare, delete(MARK, _spot(&on.name, col))].into())
}
