use crate::birth::{born, real, unborn};
use crate::cell::{cell_put, cell_seen, who};
use crate::field::bad;
use crate::make::{make, next, put, say, seen};
use crate::scope::{Scope, page};
use crate::slide::slide;
use crate::style::{row_id, style_put, style_seen};
use crate::whole::{filled, fitted, gone, lasting, now, plain, row_seen};
use ai_ax_server_db_share::{Json, Op};
use alloc::string::String;
use alloc::vec::Vec;

pub(crate) struct Back {
        pub(crate) reads: Vec<Json>,
        pub(crate) now: Json,
        pub(crate) from: Json,
        pub(crate) then: Vec<Json>,
}

type Made = Result<Back, String>;

fn _cell([on, col]: [&str; 2], row: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        let [text, marks] = to.list() else { return bad("to") };
        let col = &page(scope, on)?.col(col)?.name;
        Ok(Back {
                reads: cell_seen(on, row, col).into(),
                now: [seen("1"), seen("2")].into(),
                from: [[Json::from([from.part("0").clone()])].into(), from.part("1").clone()].into(),
                then: cell_put(on, row, col, text, marks),
        })
}

fn _style([on, col, name]: [&str; 3], row: &Json, [from, to]: [&Json; 2], scope: &Scope) -> Made {
        page(scope, on)?.col(col)?;
        let is_head = *row == Json::Num(0.0);
        let rows = if is_head { Vec::new() } else { [[row.clone()].into()].into() };
        Ok(Back {
                reads: [style_seen(on, row, col, name), row_id(on, row)].into(),
                now: [seen("1.0.0"), seen("2")].into(),
                from: [from.clone(), rows.into()].into(),
                then: [style_put(on, row, col, name, to)].into(),
        })
}

fn _row(on: &str, row: &Json, [from, to]: [&Json; 2], id: Option<&Json>, scope: &Scope) -> Made {
        let page = page(scope, on)?;
        let (names, at) = (lasting(page), row.num().unwrap_or(0.0));
        let put = filled(on, row, &fitted(to, page, row));
        if id.is_some() && *to != Json::Null {
                let then = slide(on, at, 1.0, id).into_iter().chain(put).collect();
                return Ok(Back { reads: Vec::new(), now: Json::Null, from: Json::Null, then });
        }
        let rest = if id.is_some() { slide(on, at, -1.0, id) } else { put };
        Ok(Back {
                reads: row_seen(on, row, &names).into(),
                now: now(&names),
                from: plain(fitted(from, page, row), page),
                then: gone(on, row).into_iter().chain(rest).collect(),
        })
}

fn _back(op: &Json, note: &Json, scope: &mut Scope) -> Made {
        let (key, sides) = (note.part("key"), [note.part("from"), note.part("to")]);
        let on = real(op, key.str("1"));
        match key.list() {
                [_, _, row, Json::Text(col)] => _cell([on, col], row, sides, scope),
                [_, _, row, Json::Text(col), Json::Text(name)] => _style([on, col, name], row, sides, scope),
                [_, _, row, rest @ ..] => _row(on, row, sides, rest.first(), scope),
                [_, _] if sides[1].is_true() => born(op, on, sides[1], scope),
                _ => unborn(op, on, sides[0], scope),
        }
}

pub(crate) fn turn(op: &Json, is_redo: bool) -> [Json; 2] {
        [put(0, Op::Undo, [who(op), is_redo.into()]), next(seen("0"))]
}

fn _echo(op: &Json, scope: &mut Scope) -> Result<Vec<Json>, String> {
        let other = Json::from([Json::map([("type", "lapse".into())])]);
        let mut out = Vec::from([make(Op::Keep, true)]);
        for note in op.part("notes").list() {
                let Back { reads, now, from, then } = _back(op, note, scope)?;
                out.extend(reads);
                out.push(make(Op::Same, [now, from, other.clone()]));
                out.extend(then);
        }
        out.push(say(true));
        Ok(out)
}

pub(crate) fn echo(op: &Json, scope: &mut Scope) -> Vec<Json> {
        _echo(op, scope).unwrap_or_else(|_| lapse().into())
}

pub(crate) fn lapse() -> [Json; 2] {
        [make(Op::Keep, false), next([Json::map([("type", "late".into())])])]
}

pub(crate) fn late() -> [Json; 1] {
        [make(Op::Fail, "changed since then")]
}
