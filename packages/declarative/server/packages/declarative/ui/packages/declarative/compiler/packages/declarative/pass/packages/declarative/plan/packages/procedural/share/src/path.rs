use ai_ax_share_engine_port::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;
use core::cmp::Ordering;

pub fn page_path(page: &str) -> String {
        format!("pages/{page}")
}

pub fn section_path(page: &str, sid: &str) -> String {
        format!("pages/{page}/sections/{sid}")
}

pub fn item_path(page: &str, sid: &str, id: &str) -> String {
        format!("pages/{page}/sections/{sid}/grid/{id}")
}

pub fn kid_path(page: &str, sid: &str, id: &str, kid: &str) -> String {
        format!("pages/{page}/sections/{sid}/grid/{id}/items/{kid}")
}

pub fn key_path(page: &str, key: &str) -> String {
        let parts: Vec<&str> = key.split(':').collect();
        match parts[..] {
                [sid] => section_path(page, sid),
                [sid, id] => item_path(page, sid, id),
                [sid, id, kid, ..] => kid_path(page, sid, id, kid),
                [] => String::new(),
        }
}

pub(crate) fn keys_under<T>(tree: &BTreeMap<String, T>, head: &str) -> Vec<String> {
        let mut out = Vec::new();
        let mut from = String::from(head);
        while let Some((key, _)) = tree.range(from..).next() {
                let Some(rest) = key.strip_prefix(head) else { break };
                let deep = rest.find('/');
                if deep.is_none() {
                        out.push(key.clone());
                }
                from = deep.map_or_else(|| format!("{key}\0"), |at| format!("{head}{}0", &rest[..at]));
        }
        out
}

// @NOTE 並び順の番号が同じなら、作成順 (id の番号の順) に並べる
pub(crate) fn ordered(mut list: Vec<Rc<Json>>) -> Vec<Rc<Json>> {
        let pos = |it: &Json| it.part("pos").num().unwrap_or(f64::INFINITY);
        let by_id = |a: &Json, b: &Json| (a.str("id").len(), a.str("id")).cmp(&(b.str("id").len(), b.str("id")));
        list.sort_by(|a, b| pos(a).partial_cmp(&pos(b)).unwrap_or(Ordering::Equal).then_with(|| by_id(a, b)));
        list
}
