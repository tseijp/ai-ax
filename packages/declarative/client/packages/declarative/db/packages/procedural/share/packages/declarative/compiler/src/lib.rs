#![no_std]

extern crate alloc;

mod auto;
mod ink;
mod key;
mod parse;
mod reads;

use ai_ax_client_db_share_compiler_share::{
        FAR, Json, Snap, marked, merged, pasted, shifted, state, to_looks, to_sheet,
};
use ai_ax_client_db_share_compiler_view::{laid, to_plain, view};
use ai_ax_client_db_share_compiler_write::{next_col, write};
use alloc::vec::Vec;

fn _touched(op: &Json, snap: &Snap) -> Vec<Json> {
        let (view, size) = (op.part("view"), op.part("rows").list().len() as f64);
        if ["cell", "row.clear"].contains(&op.str("type")) {
                return [op.part("row").clone()].into();
        }
        let Some(from) = view.part("skip").num().filter(|_| op.str("type") == "cells") else { return Vec::new() };
        let from = from + f64::from(u8::from(op.part("down").is_true()));
        let to = view.part("to").num().unwrap_or(from + size - 1.0);
        let is_in = |it: &(usize, &Json)| (from..=to).contains(&snap.place(it.0 as f64));
        let at = snap.facts.part("at");
        let own = at.part("0").num().filter(|it| (from..=to).contains(it)).map(|_| at.part("4").clone());
        snap.rows.iter().enumerate().filter(is_in).map(|it| it.1.part("0").clone()).chain(own).collect()
}

fn _compile(event: &Json, facts: &Json) -> Json {
        let snap = Snap::of(facts);
        let Some(event) = parse::parse(event.clone(), &snap) else { return [].into() };
        let rows = view(&event, &snap).or_else(|| write(&event, &snap)).unwrap_or_default();
        let touched: Vec<Json> = rows.iter().flat_map(|it| _touched(it.part("1"), &snap)).collect();
        if touched.is_empty() || snap.is_whole() {
                return rows.into();
        }
        let is_ahead = |it: &Json| it.str("0") == "state" && it.part("1").get("keep").is_none();
        let (states, rest): (Vec<Json>, Vec<Json>) = rows.into_iter().partition(is_ahead);
        [[state([("keep", snap.keeping(touched.into_iter()))])].into(), states, rest].concat().into()
}

fn _sheet(found: &Json, cols: &Json) -> Json {
        let kind = |name: &Json| cols.list().iter().find(|it| it.part("0") == name).map_or("", |it| it.str("2"));
        let kinds: Vec<&str> = found.part("cols").list().iter().map(kind).collect();
        let cell = |(it, kind): (&Json, &&str)| it.text().map_or(it.clone(), |it| to_plain(it.into(), kind).into());
        let line = |it: &Json| it.span(1, usize::MAX).iter().zip(&kinds).map(cell).collect::<Vec<Json>>().into();
        let rows: Vec<Json> = found.part("rows").list().iter().map(line).collect();
        let is_multi = |it: &Json| kinds.get(it.part("1").num().unwrap_or(0.0) as usize) == Some(&"multi");
        let look = |it: Json| match it.list() {
                [row, col, start, _, rest @ ..] if rest.len() == 2 && is_multi(&it) => {
                        [&[row.clone(), col.clone(), start.clone(), FAR.into()], rest].concat().into()
                }
                _ => it,
        };
        let looks: Vec<Json> = to_looks(found).into_iter().map(look).collect();
        Json::map([("text", to_sheet(&rows).into()), ("looks", looks.into()), ("rows", rows.into())])
}

fn _seen(name: &str, facts: &Json, args: &Json) -> Option<Json> {
        match name {
                "laid" => Some(laid(facts, next_col(facts))),
                "sheet" => Some(_sheet(facts, args)),
                "keyed" => Some(ink::keyed(args)),
                "marked" => Some(marked(args)),
                "merged" => Some(merged(args.part("base"), args.part("mine"), args.part("next"))),
                "pasted" => Some(pasted(args)),
                "shifted" => Some(shifted(
                        args.part("marks").list(),
                        ["text", "next"].map(|it| args.str(it)),
                        args.part("at").num(),
                )
                .into()),
                _ => None,
        }
}

ai_ax_client_db_share_compiler_share::area!(_compile, reads::READS, seen _seen);
