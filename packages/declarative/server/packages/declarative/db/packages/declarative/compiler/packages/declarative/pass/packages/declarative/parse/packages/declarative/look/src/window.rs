use crate::span::{ID, by, known, last, rows};
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, META, Op, Page, STYLE, STYLES, Scope, any, cols, cond, count, is, make, page, select, texts,
        view,
};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _SIZE: f64 = 200.0;

const _FIRST: f64 = 64.0;

const _WIDTH: &str = "4";

const _KIND: &str = "text";

fn _or(value: &Json, other: &'static str) -> Json {
        if *value == Json::Null { other.into() } else { value.clone() }
}

fn _shown(op: &Json, page: &Page) -> Vec<String> {
        if *op.part("cols") != Json::Null {
                return known(op, "cols", page);
        }
        let first = count(op, "first", _FIRST) as usize;
        let sorted = page.sorted().into_iter().filter(|it| it.kind.text() != Some("hidden"));
        sorted.take(first).map(|it| it.name.clone()).collect()
}

fn _shows(name: &str, rows: impl Into<Json>) -> Json {
        make(Op::Show, [Json::word(name), rows.into()])
}

pub(crate) fn window(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let (id, shown) = (op.str("id"), _shown(op, page));
        let from = count(op, if by(op, page).1 { "skip" } else { "top" }, 0.0);
        let on = is("page", Json::word(&page.name));
        let all: Vec<Json> = core::iter::once(ID.into()).chain(shown.into_iter().map(Json::from)).collect();
        let within = cond("held", "row", rows(op, page, &all[..1]));
        let styled = any([is("row", 0.0), within.clone()].into());
        let marks = cols(MARKS.into_iter().skip(1));
        let marks = select(MARK, marks, [on.clone(), within], ["row", "col", "start", "name"]);
        let styles = select(STYLE, cols(STYLES.into_iter().skip(1)), [on, styled], ["row", "col", "name"]);
        let up: Json = [[ID.into(), false.into(), true.into()].into()].into();
        let by = [cond("<", ID, count(op, "top", 0.0))].into();
        let low = ["first".into(), Json::word(&page.name)].into();
        let above = [
                [["col".into(), ID.into()].into(), low].into(),
                Json::word(&page.name),
                by,
                up,
                count(op, "size", 1.0).into(),
                0.0.into(),
        ];
        let listed: Vec<Json> = page
                .sorted()
                .into_iter()
                .map(|it| [Json::word(&it.name), _or(&it.width, _WIDTH), _or(&it.kind, _KIND)].into())
                .collect();
        Ok([
                view(&format!("{id}/rows"), texts(all.clone()), rows(op, page, &all), Json::Null),
                view(&format!("{id}/styles"), Json::Null, styles, format!("{id}/rows").into()),
                view(&format!("{id}/marks"), Json::Null, marks, format!("{id}/rows").into()),
                view(&format!("{id}/last"), Json::Null, last(op, page), Json::Null),
                view(&format!("{id}/above"), Json::Null, above.into(), Json::Null),
                _shows(&format!("{id}/cols"), listed),
                _shows(&format!("{id}/page"), [[Json::word(&page.name), from.into()].into()]),
        ]
        .into())
}

pub fn track(op: &Json) -> Option<Json> {
        (op.str("type") == "window").then(|| make(Op::Track, [op.part("id").clone(), op.clone()]))
}

pub(crate) fn leave(op: &Json) -> Vec<Json> {
        [make(Op::Drop, op.part("id").clone())].into()
}

pub(crate) fn hold(op: &Json) -> Vec<Json> {
        let id = op.part("op").part("id");
        [make(Op::Drop, id.clone()), make(Op::Track, [id.clone(), op.part("op").clone()])].into()
}

pub(crate) fn pages(scope: &Scope) -> Json {
        _shows("pages", scope.iter().map(|it| [Json::word(&it.name)].into()).collect::<Vec<Json>>())
}

pub(crate) fn metas() -> Json {
        view("meta", Json::Null, select(META, cols(["key", "value"]), Vec::new(), ["key"]), Json::Null)
}
