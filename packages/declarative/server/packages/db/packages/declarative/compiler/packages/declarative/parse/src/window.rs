use crate::cell::MARKS;
use crate::field::count;
use crate::make::{MARK, META, STYLE, any, cols, cond, is, make, select, texts, view};
use crate::scope::{Page, Scope, page};
use crate::whole::STYLES;
use ai_ax_server_db_share::{Json, Op};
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

fn _known(op: &Json, key: &str, page: &Page) -> Vec<String> {
        let found = op.part(key).list().iter().filter_map(|it| page.col(it.text()?).ok());
        found.map(|it| it.name.clone()).collect()
}

fn _shown(op: &Json, page: &Page) -> Vec<String> {
        if *op.part("cols") != Json::Null {
                return _known(op, "cols", page);
        }
        let first = count(op, "first", _FIRST) as usize;
        let sorted = page.sorted().into_iter().filter(|it| it.kind.text() != Some("hidden"));
        sorted.take(first).map(|it| it.name.clone()).collect()
}

fn _filter(op: &Json, page: &Page) -> Vec<Json> {
        let mut out = Vec::new();
        for (key, cmp) in [("below", "<"), ("equal", "=")] {
                let [Json::Text(name), to] = op.part(key).list() else { continue };
                out.extend(page.col(name).ok().map(|it| cond(cmp, Json::word(&it.name), to.clone())));
        }
        if let Some(text) = op.part("search").text().filter(|it| !it.is_empty()) {
                let text = text.to_ascii_lowercase();
                let has = |it| cond("has", it, Json::word(&text));
                out.push(any(_known(op, "scan", page).into_iter().map(has).collect()));
        }
        out
}

fn _rows(op: &Json, page: &Page, names: &[Json]) -> Json {
        let col = op.part("by").text().and_then(|it| page.col(it).ok()).map(|it| it.name.as_str());
        let [is_num, is_desc] = ["num", "desc"].map(|it| op.part(it).is_true());
        let is_sorted = col.is_some() || is_desc;
        let [skip, top] = [count(op, "skip", 0.0), count(op, "top", 0.0)];
        let [skip, top] = if is_sorted { [skip, 0.0] } else { [0.0, top] };
        let mut by = _filter(op, page);
        by.extend((top > 0.0).then(|| cond(">=", "_id", top)));
        let mut order: Vec<Json> = Vec::new();
        order.extend(col.map(|it| [Json::word(it), is_num.into(), is_desc.into()].into()));
        order.push(["_id".into(), false.into(), (is_desc && col.is_none()).into()].into());
        let limit = count(op, "size", 1.0);
        let cols = cols(names.iter().cloned()).into();
        [cols, Json::word(&page.name), by.into(), order.into(), limit.into(), skip.into()].into()
}

fn _shows(name: &str, rows: impl Into<Json>) -> Json {
        make(Op::Show, [Json::word(name), rows.into()])
}

pub(crate) fn window(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let (id, shown) = (op.str("id"), _shown(op, page));
        let on = is("page", Json::word(&page.name));
        let all: Vec<Json> = core::iter::once("_id".into()).chain(shown.into_iter().map(Json::from)).collect();
        let within = cond("in", "row", _rows(op, page, &all[..1]));
        let styled = any([is("row", 0.0), within.clone()].into());
        let marks = cols(MARKS.into_iter().skip(1));
        let marks = select(MARK, marks, [on.clone(), within], ["row", "col", "start", "name"]);
        let styles = select(STYLE, cols(STYLES.into_iter().skip(1)), [on, styled], ["row", "col", "name"]);
        let last = select(Json::word(&page.name), [["max".into(), "_id".into()].into()], Vec::new(), []);
        let listed: Vec<Json> = page
                .sorted()
                .into_iter()
                .map(|it| [Json::word(&it.name), _or(&it.width, _WIDTH), _or(&it.kind, _KIND)].into())
                .collect();
        Ok([
                view(&format!("{id}/rows"), texts(all.clone()), _rows(op, page, &all), Json::Null),
                view(&format!("{id}/styles"), Json::Null, styles, Json::Null),
                view(&format!("{id}/marks"), Json::Null, marks, format!("{id}/rows").into()),
                view(&format!("{id}/last"), Json::Null, last, Json::Null),
                _shows(&format!("{id}/cols"), listed),
                _shows(&format!("{id}/page"), [[Json::word(&page.name)].into()]),
        ]
        .into())
}

pub(crate) fn track(op: &Json) -> Option<Json> {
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
