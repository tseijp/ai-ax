use crate::back::Back;
use crate::field::bad;
use crate::make::{MARK, STYLE, cols, is, make, pick, seen, shape, texts};
use crate::page::import;
use crate::scope::{Scope, free, page};
use crate::whole::ided;
use ai_ax_server_db_share::{Json, Op};
use alloc::format;
use alloc::string::String;
use alloc::vec::Vec;

const _LOST: char = '\0';

fn _lost(op: &Json, on: &str) -> Json {
        format!("{}{_LOST}{on}", op.part("nth").num().unwrap_or(0.0)).into()
}

fn _some(from: Json, names: Vec<Json>, by: Vec<Json>, order: &'static str, count: usize) -> Json {
        let order = [[order.into(), false.into(), false.into()].into()].into();
        [names.into(), from, by.into(), order, (count as f64).into(), 0u8.into()].into()
}

pub(crate) fn real<'a>(op: &Json, on: &'a str) -> &'a str {
        let is_mine = |it: &Json| matches!(it.part("key").list(), [_, Json::Text(page)] if page == on);
        let is_mine = op.part("notes").list().iter().any(is_mine);
        on.rsplit(_LOST).next().filter(|_| is_mine).unwrap_or(on)
}

pub(crate) fn unborn(op: &Json, on: &str, from: &Json, scope: &mut Scope) -> Result<Back, String> {
        let [Json::List(names), Json::List(rows)] = from.list() else { return bad("from") };
        let found = page(scope, on)?.names();
        if texts(found.iter().cloned()).list() != names {
                return bad("page");
        }
        let id = |(at, row): (usize, &Json)| Json::List([&[(at as f64 + 1.0).into()], row.list()].concat());
        let rows: Vec<Json> = rows.iter().enumerate().map(id).collect();
        let by = || [is("page", Json::word(on))].into();
        let mine = |to: u8, from: &'static str| pick(to, _some(from.into(), cols(["page"]), by(), "page", 1));
        scope.retain(|it| it.name != on);
        Ok(Back {
                reads: [
                        pick(1, _some(Json::word(on), cols(ided(&found)), Vec::new(), "_id", rows.len() + 1)),
                        mine(2, STYLE),
                        mine(3, MARK),
                ]
                .into(),
                now: ["1", "2", "3"].map(seen).into(),
                from: [rows, Vec::new(), Vec::new()].map(Json::List).into(),
                then: [shape("drop", [on]), make(Op::Slide, ["page".into(), Json::word(on), _lost(op, on)])].into(),
        })
}

pub(crate) fn born(op: &Json, on: &str, to: &Json, scope: &mut Scope) -> Result<Back, String> {
        free(scope, on)?;
        let [names, rows] = to.list() else { return bad("to") };
        let op_of = [("page", Json::word(on)), ("names", names.clone()), ("rows", rows.clone())];
        let mut then = import(&Json::map(op_of), scope)?;
        then.push(make(Op::Slide, ["page".into(), _lost(op, on), Json::word(on)]));
        Ok(Back { reads: Vec::new(), now: Json::Null, from: Json::Null, then })
}
