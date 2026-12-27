use crate::col::{add, rename};
use crate::paint::{looks, worn};
use crate::row::suited;
use ai_ax_server_db_compiler_pass_parse_share::{
        Json, MARK, MARKS, Op, Page, STYLE, STYLES, Scope, any, bad, cols, cond, is, make, names_of, need, node, page,
        pick, raw, rows, say, seen, select, texts, val,
};
use ai_ax_server_db_compiler_pass_parse_turn_edit_image::{
        block_blank, block_seen, block_worn, dated, fresh, log, words,
};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

fn _owned(op: &Json, col: &str) -> Json {
        Json::map(["id", "page", "turn"].map(|it| (it, op.part(it).clone()))).with("col", Json::word(col))
}

pub(crate) fn grown(op: &Json, scope: &mut Scope, names: &[String]) -> Result<(Vec<Json>, Vec<String>), String> {
        let (on, mut out) = (op.str("page"), Vec::new());
        for it in names.iter().filter(|_| op.part("grow").is_true()) {
                if page(scope, on)?.col(it).is_err() {
                        out.extend(add(&_owned(op, it), scope)?.0);
                }
        }
        let on = page(scope, on)?;
        let names = names.iter().map(|it| on.col(it).map(|it| it.name.clone())).collect::<Result<_, _>>()?;
        Ok((out, names))
}

fn _placed(page: &str, row: i64) -> [Json; 3] {
        let late = Json::map([("type", "late".into())]);
        let on = page.replace('"', "\"\"");
        let seen_at = format!(
                r#"with r(id, top) as (select max("_id") filter (where "_id" = {row}), ifnull(max("_id"), 0) from "{on}") select id from r where id is not null or top + 1 = {row}"#
        );
        [
                raw(7, seen_at),
                need("7.0", format!("no row: {row}")),
                make(Op::Same, [seen("1.0.0"), seen("7.0.0"), [late].into()]),
        ]
}

fn _topped(page: &Page, names: &[String], dates: &[Json]) -> Vec<Json> {
        let top = || seen("1.0.0");
        let on = || {
                let own = any(words(names).map(|it| is("col", it)).collect());
                [is("page", Json::word(&page.name)), is("row", top()), own]
        };
        let side = |heads: &[&'static str]| [&[val(0.0)], &cols(heads.iter().copied())[..]].concat();
        let cells = cols(words(names)).into_iter().chain(dates.iter().cloned().map(val)).collect::<Vec<Json>>();
        let rest = [["of".into(), "_id".into(), seen("1")].into(), cond("!=", "_id", top())];
        [
                pick(10, select(Json::word(&page.name), cells, [is("_id", top())], [])),
                pick(11, select(MARK, side(&MARKS[2..]), on(), ["col", "start", "name"])),
                pick(12, select(STYLE, side(&STYLES[2..]), on(), ["col", "name"])),
                pick(1, select(Json::word(&page.name), cols(["_id"]), rest, ["_id"])),
        ]
        .into()
}

fn _block(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let given = names_of(op.part("cols")).unwrap_or_default();
        let (is_down, is_long) = (op.part("down").is_true(), op.part("view").part("to").num().is_some());
        let is_all = op.part("all").is_true();
        if is_down && !is_long {
                return Err("cells.down needs view.to".into());
        }
        if is_down != (*op.part("rows") == Json::Null) {
                return if is_down { Err("cells.down takes no cells.rows".into()) } else { bad("cells.rows") };
        }
        let mut rows = if is_down { [Vec::new().into()].into() } else { rows(op, given.len())? };
        let (mut out, names) = grown(op, scope, &given)?;
        if rows.is_empty() {
                return Ok(out);
        }
        let page = page(scope, op.str("page"))?;
        rows = if is_down { rows } else { suited(op, page, &names, rows)? };
        let (given, is_dressed, size) = (rows.clone(), is_down || *op.part("looks") != Json::Null, rows.len() as f64);
        let turn = if is_long || is_all { size.into() } else { Json::Null };
        let (on, ids, made, mut all) = (&page.name, seen("1"), seen("4"), names.clone());
        dated(op, page, &mut all, &mut rows);
        let heads = texts(all.iter().cloned());
        let late = texts(all.iter().filter(|it| !names.contains(it) && fresh(page, it)).cloned());
        let own = texts(names.iter().cloned());
        out.push(pick(1, op.part("on").clone()));
        out.extend(op.part("row").num().filter(|it| *it > 0.0).into_iter().flat_map(|it| _placed(on, it as i64)));
        out.extend(is_long.then(|| {
                make(
                        Op::Need,
                        [seen(format!("1.{}.0", size as i64 - 1)), "the view has fewer rows than cells.rows".into()],
                )
        }));
        out.extend(is_down.then(|| _topped(page, &names, rows[0].list())).into_iter().flatten());
        let looks =
                if is_down { [seen("11"), seen("12")] } else { [true, false].map(|it| looks(op, &names, &given, it)) };
        let rows = if is_down { seen("10") } else { rows.into() };
        out.extend(block_seen(2, on, heads.list(), &ids));
        out.push(node("block", 4, [Json::word(on), heads.clone(), ids.clone(), rows, own.clone(), late, turn]));
        out.push(block_blank(on, own.list(), &ids));
        let [rows_now, marks_now] = block_seen(5, on, heads.list(), &made);
        out.push(rows_now);
        if is_dressed {
                out.extend(worn(op, on, &names, (&looks[0], size), true));
        } else {
                out.extend(block_worn(on, ["2", "3"].map(seen), seen("5"), &own));
        }
        out.push(marks_now);
        let sides = [["2", "3"], ["5", "6"]].map(|it| [heads.clone(), seen(it[0]), seen(it[1])]);
        let [from, to] = sides;
        out.push(log(op, ["block".into(), Json::word(on)], from, to));
        if is_dressed {
                out.extend(worn(op, on, &names, (&looks[1], size), false));
        }
        out.extend((!is_all).then(|| say(made)));
        Ok(out)
}

pub(crate) fn block(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let mut out = _block(op, scope)?;
        let Json::Map(names) = op.part("names") else { return Ok(out) };
        for (col, name) in names {
                out.extend(rename(&_owned(op, col).with("name", name.clone()), scope)?.0);
        }
        Ok(out)
}
