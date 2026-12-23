use crate::text::Text;
use ai_ax_server_db_share::Json;
use alloc::format;

fn _either(out: &mut Text, conds: &[Json]) {
        match conds {
                [] => _ = out.put("0"),
                [one] => _cond(out, one),
                _ => {
                        let (left, right) = conds.split_at(conds.len() / 2);
                        out.put("(");
                        _either(out, left);
                        out.put(" or ");
                        _either(out, right);
                        out.put(")");
                }
        }
}

fn _within(out: &mut Text, col: &Json, from: &Json) {
        out.name(col).put(" in (");
        select(out, from);
        out.put(")");
}

fn _under(out: &mut Text, col: &Json, prefix: &Json) {
        let edge = |end: &str| format!("{}{end}", prefix.text().unwrap_or("")).into();
        out.name(col).put(" >= ").value(&edge("/")).put(" and ").name(col).put(" < ").value(&edge("0"));
}

fn _cond(out: &mut Text, cond: &Json) {
        let [Json::Text(kind), col, rest @ ..] = cond.list() else { return };
        match (&**kind, rest) {
                ("or", _) => _either(out, col.list()),
                ("in", [from]) => _within(out, col, from),
                ("of", [list]) => _ = out.name(col).put(" in (select \"value\" from json_each(").value(list).put("))"),
                ("under", [prefix]) => _under(out, col, prefix),
                ("has", [text]) => _ = out.put("instr(lower(").name(col).put("), ").value(text).put(") > 0"),
                ("=", [Json::Null]) => _ = out.name(col).put(" is null"),
                ("!=", [value]) => _ = out.name(col).put(" is not ").value(value),
                (_, [value]) => _ = out.name(col).put(" ").put(kind).put(" ").value(value),
                _ => {}
        }
}

pub(crate) fn conds(out: &mut Text, by: &Json) {
        for (at, it) in by.list().iter().enumerate() {
                out.put(if at > 0 { " and " } else { " where " });
                _cond(out, it);
        }
}

pub(crate) fn expr(out: &mut Text, expr: &Json) {
        let [Json::Text(kind), value, rest @ ..] = expr.list() else { return };
        match (&**kind, rest) {
                ("col", _) => _ = out.name(value),
                ("max", _) => _ = out.put("max(").name(value).put(")"),
                ("turn", [step]) => _ = out.put("-(").name(value).put(" + ").value(step).put(")"),
                _ => _ = out.value(value),
        }
}

fn _order(out: &mut Text, order: &Json) {
        let [col, is_num, is_desc] = order.list() else { return };
        out.put(if is_num.is_true() { "cast(" } else { "" }).name(col);
        out.put(if is_num.is_true() { " as real)" } else { "" });
        out.put(if is_desc.is_true() { " desc" } else { "" });
}

pub(crate) fn select(out: &mut Text, it: &Json) {
        let [cols, from, by, order, limit, skip] = it.list() else { return };
        for (at, col) in cols.list().iter().enumerate() {
                out.put(if at > 0 { ", " } else { "select " });
                expr(out, col);
        }
        out.put(" from ").name(from);
        conds(out, by);
        for (at, it) in order.list().iter().enumerate() {
                out.put(if at > 0 { ", " } else { " order by " });
                _order(out, it);
        }
        if *limit != Json::Null {
                out.put(" limit ").value(limit).put(" offset ").value(skip);
        }
}

pub(crate) fn picked(it: &Json) -> Json {
        let mut out = Text::default();
        select(&mut out, it);
        out.args()
}
