use ai_ax_share::Json;
use alloc::collections::BTreeMap;
use alloc::format;
use alloc::rc::Rc;
use alloc::string::String;
use alloc::vec::Vec;
use core::cmp::Ordering;

pub(crate) fn page_path(page: &str) -> String {
        format!("pages/{page}")
}

pub(crate) fn section_path(page: &str, sid: &str) -> String {
        format!("pages/{page}/sections/{sid}")
}

pub(crate) fn item_path(page: &str, sid: &str, id: &str) -> String {
        format!("pages/{page}/sections/{sid}/grid/{id}")
}

pub(crate) fn kid_path(page: &str, sid: &str, id: &str, kid: &str) -> String {
        format!("pages/{page}/sections/{sid}/grid/{id}/items/{kid}")
}

pub(crate) fn key_path(page: &str, key: &str) -> String {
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

fn _pos(it: &Json) -> f64 {
        it.part("pos").num().unwrap_or(f64::INFINITY)
}

pub(crate) fn ordered(mut list: Vec<Rc<Json>>) -> Vec<Rc<Json>> {
        let by_pos = |a: &Json, b: &Json| _pos(a).partial_cmp(&_pos(b)).unwrap_or(Ordering::Equal);
        list.sort_by(|a, b| by_pos(a, b).then_with(|| a.str("id").cmp(b.str("id"))));
        list
}
