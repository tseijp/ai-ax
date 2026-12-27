use ai_ax_server_db_compiler_pass_parse_share::{Json, Op, Scope, count, filled, make, merged, need, page, seen};
use ai_ax_server_db_compiler_pass_parse_turn_edit_cast::{picked, picks};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{
        block_seen, block_worn, cell_put, cell_seen, changed, dates_seen, log, marks_seen,
};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _MIXED: [&str; 6] = ["", "text", "multi", "table", "created", "updated"];

fn _marks(op: &Json, text: &Json) -> Json {
        let is_open = |it: &str| it.is_empty() || it.ends_with('\n');
        let size = text.text().map_or(0, |it| it.encode_utf16().count() + usize::from(is_open(it))) as f64;
        let own = op.str("text").encode_utf16().count() as f64;
        let edge = |it: &Json, key: &str| it.part(key).num().unwrap_or(0.0);
        let stop = |it: &Json| if edge(it, "1") >= own { size } else { edge(it, "1") };
        let mark = |it: &Json| {
                let ends = [edge(it, "0").max(0.0).into(), stop(it).min(size).into()];
                [&ends[..], &it.list()[2..]].concat()
        };
        let mut out: Vec<Vec<Json>> = op.part("marks").list().iter().map(mark).collect();
        let key = |it: &Vec<Json>| (it[0].num().unwrap_or(0.0) as u32, String::from(it[2].text().unwrap_or("")));
        out.retain(|it| it[0].num() < it[1].num());
        out.reverse();
        out.sort_by_key(key);
        out.dedup_by_key(|it| key(it));
        Json::List(out.into_iter().map(Json::List).collect())
}

pub fn side(it: &Json) -> Json {
        Json::map([("text", it.part("0").clone()), ("marks", it.part("1").clone())])
}

pub fn mixed([base, mine, next]: [&Json; 3]) -> Json {
        let [was, own, late] = [base, mine, next].map(|it| it.str("text"));
        let is_blank = late.is_empty() && was.trim().is_empty() && own != was;
        let made = picked([base, mine, next]).unwrap_or_else(|| merged(if is_blank { next } else { base }, mine, next));
        let text = filled(made.part("text"));
        [text.clone(), _marks(&made, &text)].into()
}

fn _blended(op: &Json, kind: &Json) -> Json {
        let is_multi = kind.text() == Some("multi");
        let bare =
                |it: Json| if is_multi { Json::map([("text", picks(kind, it.part("text"), &Json::Null))]) } else { it };
        let made = mixed([op.part("was").clone(), op.clone(), side(op.part("held"))].map(bare).each_ref());
        let marks = if is_multi { Json::Null } else { made.part("1").clone() };
        op.clone().with("text", made.part("0").clone()).with("marks", marks)
}

fn _same(op: &Json) -> Option<Json> {
        let (was, now) = (op.part("was"), Json::from([seen("1.0.0"), seen("2")]));
        let late = || Json::map([("type", "late".into())]);
        let other = [if op.part("many").is_true() { late() } else { op.clone().with("held", now.clone()) }].into();
        let is_free = *was != Json::Null && op.get("held").is_none();
        is_free.then(|| make(Op::Same, [now, [was.part("text").clone(), _marks(was, was.part("text"))].into(), other]))
}

pub(crate) fn cell(op: &Json, scope: &Scope) -> Result<Vec<Json>, String> {
        let page = page(scope, op.str("page"))?;
        let on = page.col(op.str("col"))?;
        let whole = (!_MIXED.contains(&on.kind.text().unwrap_or(""))).then(|| op.clone().with("was", Json::Null));
        let op = whole.as_ref().unwrap_or(op);
        let own = op.get("held").map(|_| _blended(op, &on.kind));
        let op = own.as_ref().unwrap_or(op);
        let (col, at, text) = (&on.name, count(op, "row", 1.0), picks(&on.kind, op.part("text"), op.part("now")));
        let (row, marks) = (at.into(), _marks(op, &text));
        let mut out = Vec::from(cell_seen(&page.name, &row, col));
        out.push(need("1.0", format!("no row: {}", at as i64)));
        out.extend(_same(op));
        let [was, dates] = [3, 7].map(|it| dates_seen(it, page, &row, col));
        out.extend(was.0);
        out.extend(changed(op, page, &row, [Json::word(col), text.clone()]));
        let (is_worn, names) = (*op.part("marks") == Json::Null && text != Json::Null, Json::from([Json::word(col)]));
        let ids = [[row.clone()].into()].into();
        let now = [[row.clone(), text.clone()].into()].into();
        let own = is_worn.then(|| block_seen(5, &page.name, names.list(), &ids));
        out.extend(own.into_iter().flatten());
        out.extend(cell_put(&page.name, &row, col, &text, &marks));
        let worn = is_worn.then(|| block_worn(&page.name, ["5", "6"].map(seen), now, &names));
        out.extend(worn.into_iter().flatten().chain(is_worn.then(|| marks_seen(4, &page.name, &row, col))));
        out.extend(dates.0);
        let key = ["cell".into(), Json::word(&page.name), row, Json::word(col), (*op.part("was") != Json::Null).into()];
        let marks = if is_worn { seen("4") } else { marks };
        out.push(log(op, key, [seen("1.0.0"), seen("2"), was.1], [text, marks, dates.1]));
        Ok(out)
}
