use crate::make::{is, update, val};
use crate::scope::{Col, Page, is_same};
use ai_ax_server_db_share::Json;
use alloc::string::String;
use alloc::vec::Vec;

const _KINDS: [&str; 2] = ["updated", "created"];

fn _is_kind(col: &Col, kinds: &[&str]) -> bool {
        col.kind.text().is_some_and(|it| kinds.contains(&it))
}

pub(crate) fn is_dated(col: &Col) -> bool {
        _is_kind(col, &_KINDS)
}

pub(crate) fn born(op: &Json, page: &Page, cells: &mut [Json]) {
        let now = op.part("now");
        let fresh = page.cols.iter().zip(cells).filter(|it| *it.1 == Json::Null && is_dated(it.0));
        fresh.filter(|_| now.text().is_some()).for_each(|it| it.1.clone_from(now));
}

pub(crate) fn dated(op: &Json, page: &Page, names: &mut Vec<String>, rows: &mut [Json]) {
        let now = op.part("now");
        let is_lone = |it: &&Col| is_dated(it) && !names.iter().any(|on| is_same(on, &it.name));
        let fresh = page.cols.iter().filter(|_| now.text().is_some()).filter(is_lone);
        let more: Vec<String> = fresh.map(|it| it.name.clone()).collect();
        let dates: Vec<Json> = more.iter().map(|_| now.clone()).collect();
        rows.iter_mut().for_each(|it| *it = [it.list(), &dates].concat().into());
        names.extend(more);
}

pub(crate) fn changed(op: &Json, page: &Page, row: &Json, col: &str) -> Vec<Json> {
        let now = op.part("now");
        let kept = page.cols.iter().filter(|it| now.text().is_some() && it.name != col && _is_kind(it, &_KINDS[..1]));
        let put = |it: &Col| {
                let set: Json = [Json::word(&it.name), val(now.clone())].into();
                update(Json::word(&page.name), [set], [is("_id", row.clone())])
        };
        kept.map(put).collect()
}
