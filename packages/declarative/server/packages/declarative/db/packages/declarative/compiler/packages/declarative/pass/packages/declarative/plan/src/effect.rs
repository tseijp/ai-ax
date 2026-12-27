use crate::schema::{META, STYLE};
use ai_ax_server_db_share::Json;
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _QUIET: [&str; 6] = ["pick", "view", "do", "when", "jump", "label"];

pub(crate) fn kind(node: &Json) -> &str {
        node.list().first().and_then(Json::text).unwrap_or("")
}

pub(crate) fn listed(tags: Vec<String>) -> Json {
        Json::List(tags.into_iter().map(Json::from).collect())
}

pub(crate) fn tag(kind: &str, page: &str) -> String {
        if kind == META { kind.into() } else { format!("{kind}/{}", page.to_ascii_lowercase()) }
}

fn _cell(page: &str, col: &str) -> String {
        tag("cells", &format!("{page}/{col}"))
}

pub(crate) fn is_page(table: &str) -> bool {
        !table.starts_with('_')
}

fn _col_of(value: Option<&Json>) -> Option<&str> {
        value.and_then(Json::text).filter(|it| *it != "_id")
}

fn _page_of(by: &Json) -> &str {
        let on = |it: &'_ &Json| matches!(it.list(), [_, Json::Text(col), Json::Text(_)] if col == "page");
        by.list().iter().find(on).and_then(|it| it.list()[2].text()).unwrap_or("")
}

fn _is_sheet(by: &Json) -> bool {
        let is_row = |it: &Json| matches!(it.list(), [_, Json::Text(col), at] if col == "row" && *at != 0u8.into());
        !by.list().iter().any(is_row)
}

fn _live(cond: &Json) -> Vec<&str> {
        match cond.list() {
                [Json::Text(kind), conds] if kind == "or" => conds.list().iter().flat_map(_live).collect(),
                [Json::Text(kind), col, _] if kind != "in" => _col_of(Some(col)).into_iter().collect(),
                _ => Vec::new(),
        }
}

fn _nested(cond: &Json) -> Vec<String> {
        match cond.list() {
                [Json::Text(kind), conds] if kind == "or" => conds.list().iter().flat_map(_nested).collect(),
                [Json::Text(kind), _, select] if kind == "in" || kind == "held" => reads(select),
                _ => Vec::new(),
        }
}

pub(crate) fn reads(select: &Json) -> Vec<String> {
        let [cols, Json::Text(from), by, order, ..] = select.list() else { return Vec::new() };
        let mut out: Vec<String> = by.list().iter().flat_map(_nested).collect();
        if !is_page(from) {
                out.push(tag(from, _page_of(by)));
                return out;
        }
        let is_shown = |it: &Json| kind(it) == "col" && _col_of(it.get("1")).is_some();
        let sorts = order.list().iter().filter_map(|it| _col_of(it.get("0")));
        out.push(tag("rows", from));
        out.extend(cols.list().iter().any(is_shown).then(|| tag("shown", from)));
        out.extend(by.list().iter().flat_map(_live).chain(sorts).map(|it| _cell(from, it)));
        out
}

pub(crate) fn writes(node: &Json, is_fixed: bool) -> Vec<String> {
        let [_, _, Json::Text(table), rest @ ..] = node.list() else { return Vec::new() };
        let over = |page: &str| [tag(if is_page(table) { "rows" } else { table }, page)].into();
        match (kind(node), rest) {
                ("insert" | "block", _) if is_page(table) => over(table),
                ("pour", [page, ..]) => over(page.text().unwrap_or("")),
                ("fill", [col, _]) => [_cell(table, col.text().unwrap_or("")), tag("shown", table)].into(),
                ("insert", [_, rows, _]) => over(rows.get("0").and_then(|it| it.list().first()?.text()).unwrap_or("")),
                ("update", [set, _]) if is_page(table) => {
                        let cols: Vec<&str> = set.list().iter().filter_map(|it| _col_of(it.get("0"))).collect();
                        if cols.is_empty() {
                                return over(table);
                        }
                        let shown = (!is_fixed).then(|| tag("shown", table));
                        cols.into_iter().map(|it| _cell(table, it)).chain(shown).collect()
                }
                ("update", [_, by]) | ("delete", [by]) => over(if is_page(table) { table } else { _page_of(by) }),
                _ if is_free(node) => ["*".into()].into(),
                _ => Vec::new(),
        }
}

pub(crate) fn is_free(node: &Json) -> bool {
        kind(node) == "raw" && node.list().get(4).is_some_and(Json::is_true)
}

pub(crate) fn is_guarded(node: &Json) -> bool {
        is_free(node) && node.list().get(5).is_some_and(Json::is_true)
}

pub(crate) fn is_write(node: &Json) -> bool {
        is_free(node) || (kind(node) != "raw" && !_QUIET.contains(&kind(node)))
}

pub(crate) fn is_shape(node: &Json) -> bool {
        let is_style = node.list().get(2).and_then(Json::text) == Some(STYLE);
        match (kind(node), node.list()) {
                ("insert", [_, _, _, _, rows, _]) => {
                        is_style && rows.list().iter().any(|it| it.list().get(1) == Some(&0u8.into()))
                }
                ("update" | "copy" | "block" | "fill", _) => is_style,
                ("pour", _) => false,
                ("delete", [_, _, _, by]) => is_style && _is_sheet(by),
                _ => is_write(node) && !is_guarded(node),
        }
}
