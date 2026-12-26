use crate::rank::ranked;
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
                ("held", _) => _ = out.name(col).put(" in (select \"value\" from json_each(?))"),
                ("of", [list]) => {
                        _ = out.name(col).put(" in (select \"value\" ->> 0 from json_each(").value(list).put("))")
                }
                ("under", [prefix]) => _under(out, col, prefix),
                ("has", [text]) => _ = out.put("instr(lower(").name(col).put("), ").value(text).put(") > 0"),
                ("late", [size]) => _ = out.name(col).put(" > last_insert_rowid() - ").value(size),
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
                ("first", _) => _ = out.put("(select min(\"_id\") from ").name(value).put(")"),
                ("last", _) => _ = out.put("count(").name(value).put(") - 1"),
                ("turn", [step]) => _ = out.put("-(").name(value).put(" + ").value(step).put(")"),
                _ => _ = out.value(value),
        }
}

fn _order(out: &mut Text, order: &Json) {
        let [col, is_ranked, is_desc] = order.list() else { return };
        if is_ranked.is_true() {
                ranked(out, col, is_desc.is_true());
        } else {
                out.name(col);
        }
        out.put(if is_desc.is_true() { " desc" } else { "" });
}

fn _held(out: &mut Text, [page, rows]: [&Json; 2]) {
        out.put("select j.\"value\" ->> 0, j.\"value\" ->> 1 from json_each(").value(rows);
        out.put(") j where j.\"value\" ->> 0 in (select \"_id\" from ").name(page).put(") order by j.\"key\"");
}

fn _orders(out: &mut Text, orders: &Json) {
        for (at, it) in orders.list().iter().enumerate() {
                out.put(if at > 0 { ", " } else { " order by " });
                _order(out, it);
        }
}

fn _seat(out: &mut Text, all: &Json, row: &Json) {
        let [_, from, by, orders, ..] = all.list() else { return };
        out.put("select ifnull((select n from (select \"_id\", row_number() over (");
        _orders(out, orders);
        out.put(") - 1 n from ").name(from);
        conds(out, by);
        out.put(") where \"_id\" = ").value(row).put("), -1)");
}

pub(crate) fn select(out: &mut Text, it: &Json) {
        match it.list() {
                [page, rows] => return _held(out, [page, rows]),
                [all, row, _] => return _seat(out, all, row),
                _ => {}
        }
        let [cols, from, by, order, limit, skip] = it.list() else { return };
        for (at, col) in cols.list().iter().enumerate() {
                out.put(if at > 0 { ", " } else { "select " });
                expr(out, col);
        }
        out.put(" from ").name(from);
        conds(out, by);
        _orders(out, order);
        if *limit != Json::Null {
                out.put(" limit ").value(limit).put(" offset ").value(skip);
        }
}

pub(crate) fn picked(it: &Json) -> Json {
        let mut out = Text::default();
        select(&mut out, it);
        out.args()
}
