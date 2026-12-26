use crate::effect::{is_page, is_shape, kind, listed, tag, writes};
use crate::schema::MARK;
use ai_ax_server_db_share::{Json, Op};
use alloc::string::String;
use alloc::vec::Vec;

fn _set(node: &Json) -> Option<Json> {
        let [_, _, Json::Text(page), set, by] = node.list() else { return None };
        let ([pair], [id, rest @ ..]) = (set.list(), by.list()) else { return None };
        let ([col, value], [cmp, name, id]) = (pair.list(), id.list()) else { return None };
        let is_one = kind(node) == "update" && is_page(page) && kind(value) == "val";
        let is_row = cmp.text() == Some("=") && name.text() == Some("_id");
        let is_other = |it: &Json| it.str("0") == "!=" && it.part("1") == col && Some(it.part("2")) == value.get("1");
        let is_own = rest.iter().all(is_other);
        (is_one && is_row && is_own)
                .then(|| [tag("shown", page).into(), id.clone(), col.clone(), value.list()[1].clone()].into())
}

fn _group(node: &Json) -> Option<[&Json; 3]> {
        let [_, _, Json::Text(table), by] = node.list() else { return None };
        let [page, row, col] = by.list() else { return None };
        let is_group = kind(node) == "delete" && table == MARK && kind(page) == "=" && kind(row) == "=";
        is_group.then(|| [page, row, col].map(|it| &it.list()[2]))
}

fn _filled<'a>(node: Option<&'a Json>, key: [&Json; 3]) -> Option<&'a [Json]> {
        let [_, _, Json::Text(table), _, rows, _] = node?.list() else { return None };
        let is_same = |row: &Json| row.list().iter().zip(key).filter(|it| it.0 == it.1).count() == 3;
        (table == MARK && rows.list().iter().all(is_same)).then(|| rows.list())
}

fn _splice(nodes: &[Json], at: usize) -> Option<Json> {
        let key = _group(&nodes[at])?;
        let rows = _filled(nodes.get(at + 1), key).unwrap_or(&[]).iter().map(|it| Json::List(it.list()[1..].to_vec()));
        let rows = rows.collect();
        Some([tag(MARK, key[0].text()?).into(), [key[1].clone(), key[2].clone()].into(), Json::List(rows)].into())
}

fn _is_filled(nodes: &[Json], at: usize) -> bool {
        at > 0 && _group(&nodes[at - 1]).is_some_and(|key| _filled(nodes.get(at), key).is_some())
}

pub(crate) fn touches(nodes: &[Json]) -> Vec<(Op, Json)> {
        if nodes.iter().any(is_shape) {
                return [(Op::Schema, Json::Null)].into();
        }
        let (mut out, mut tags): (Vec<(Op, Json)>, Vec<String>) = (Vec::new(), Vec::new());
        for (at, node) in nodes.iter().enumerate().filter(|it| !_is_filled(nodes, it.0)) {
                let splice = _splice(nodes, at).map(|it| (Op::Splice, it));
                let set = _set(node).map(|it| (Op::Set, it));
                if splice.is_none() {
                        tags.extend(writes(node, set.is_some()));
                }
                out.extend(splice.or(set));
        }
        tags.sort();
        tags.dedup();
        out.extend((!tags.is_empty()).then(|| (Op::Touch, listed(tags))));
        out
}
