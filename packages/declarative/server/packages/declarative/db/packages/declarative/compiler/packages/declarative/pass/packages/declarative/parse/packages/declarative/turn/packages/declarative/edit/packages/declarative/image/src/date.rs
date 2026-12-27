use ai_ax_server_db_compiler_pass_parse_share::{
        Col, Json, Page, cols, cond, is, is_same, pick, seen, select, update, val,
};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _KINDS: [&str; 2] = ["updated", "created"];

fn _is_kind(col: &Col, kinds: &[&str]) -> bool {
        col.kind.text().is_some_and(|it| kinds.contains(&it))
}

pub(crate) fn is_dated(col: &Col) -> bool {
        _is_kind(col, &_KINDS)
}

pub fn fresh(page: &Page, name: &str) -> bool {
        page.col(name).is_ok_and(|it| _is_kind(it, &_KINDS[..1]))
}

pub fn born(op: &Json, page: &Page, cells: &mut [Json]) {
        let now = op.part("now");
        let fresh = page.cols.iter().zip(cells).filter(|it| *it.1 == Json::Null && is_dated(it.0));
        fresh.filter(|_| now.text().is_some()).for_each(|it| it.1.clone_from(now));
}

pub fn dated(op: &Json, page: &Page, names: &mut Vec<String>, rows: &mut [Json]) {
        let now = op.part("now");
        let is_lone = |it: &&Col| is_dated(it) && !names.iter().any(|on| is_same(on, &it.name));
        let fresh = page.cols.iter().filter(|_| now.text().is_some()).filter(is_lone);
        let more: Vec<String> = fresh.map(|it| it.name.clone()).collect();
        let dates: Vec<Json> = more.iter().map(|_| now.clone()).collect();
        rows.iter_mut().for_each(|it| *it = [it.list(), &dates].concat().into());
        names.extend(more);
}

pub fn twin(op: &Json, page: &Page) -> Vec<Json> {
        let held = |(at, it): (usize, &Col)| (!is_dated(it)).then(|| seen(format!("1.0.{}", at + 1)));
        let mut cells: Vec<Json> = page.cols.iter().enumerate().map(|it| held(it).unwrap_or_default()).collect();
        born(op, page, &mut cells);
        cells
}

fn _stamps(op: &Json, page: &Page, col: &Json) -> Vec<Json> {
        let now = op.part("now");
        let is_own = |it: &&Col| now.text().is_some() && col.text() != Some(&*it.name) && _is_kind(it, &_KINDS[..1]);
        page.cols.iter().filter(is_own).map(|it| [Json::word(&it.name), val(now.clone())].into()).collect()
}

pub fn emptied(op: &Json, page: &Page) -> Vec<Json> {
        let own = page.cols.iter().filter(|it| !is_dated(it));
        own.map(|it| [Json::word(&it.name), val(Json::Null)].into()).chain(_stamps(op, page, &Json::Null)).collect()
}

pub fn changed(op: &Json, page: &Page, row: &Json, [col, text]: [Json; 2]) -> Vec<Json> {
        let by = || [is("_id", row.clone()), cond("!=", col.clone(), text.clone())];
        _stamps(op, page, &col).into_iter().map(|set| update(Json::word(&page.name), [set], by())).collect()
}

pub fn dates_seen(to: u8, page: &Page, row: &Json, col: &str) -> (Vec<Json>, Json) {
        let own = page.cols.iter().filter(|it| it.name != col && _is_kind(it, &_KINDS[..1]));
        let names: Vec<Json> = own.map(|it| Json::word(&it.name)).collect();
        if names.is_empty() {
                return (Vec::new(), Json::Null);
        }
        let read = select(Json::word(&page.name), cols(names.iter().cloned()), [is("_id", row.clone())], []);
        let pair = |(at, it): (usize, Json)| [it, seen(format!("{to}.0.{at}"))].into();
        ([pick(to, read)].into(), names.into_iter().enumerate().map(pair).collect::<Vec<Json>>().into())
}

pub fn dates_put(page: &Page, row: &Json, [from, to]: [&Json; 2]) -> Vec<Json> {
        let is_own =
                |it: &(&Json, &Json)| it.0 != it.1 && it.0.part("0") == it.1.part("0") && fresh(page, it.1.str("0"));
        let put = |(from, to): (&Json, &Json)| {
                let (name, on) = (Json::word(to.str("0")), Json::word(&page.name));
                let set: Json = [name.clone(), val(to.part("1").clone())].into();
                update(on, [set], [is("_id", row.clone()), is(name, from.part("1").clone())])
        };
        from.list().iter().zip(to.list()).filter(is_own).map(put).collect()
}
