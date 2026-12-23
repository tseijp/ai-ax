#![no_std]

extern crate alloc;

mod query;
mod stmt;
mod text;

use ai_ax_server_db_share::{Item, Json, MUTE, Op, assemble, encode};
use alloc::vec::Vec;

fn _item(node: &Json) -> Option<Item<Op>> {
        let [Json::Text(kind), Json::Num(to), rest @ ..] = node.list() else { return None };
        let to = *to as u8;
        let made = |op: Op, args: Json| Some(Item::Do(op, to, args));
        match (&**kind, rest) {
                ("label", [label]) => Some(Item::Label(label.clone())),
                ("jump", [label]) => Some(Item::Hop(Op::Jump, Json::Null, label.clone())),
                ("when", [label, args]) => Some(Item::Hop(Op::When, args.clone(), label.clone())),
                ("do", [op, args]) => made(Op::of(op)?, args.clone()),
                ("pick", [select]) => made(Op::Sql, query::picked(select)),
                ("view", [name, head, select, tags, on]) => {
                        let [name, head, tags, on] = [name, head, tags, on].map(Json::clone);
                        made(Op::View, [name, tags, head, query::picked(select), on].into())
                }
                ("raw", [text, params, _, Json::Null]) => {
                        let params = params.list().iter().map(text::param).collect();
                        made(Op::Sql, [text.clone(), Json::List(params)].into())
                }
                ("raw", [text, _, _, limits]) => {
                        made(Op::Read, Json::List([&[text.clone()], limits.list()].concat()))
                }
                _ => made(Op::Sql, stmt::stmt(kind, rest, (1..MUTE).contains(&to))),
        }
}

pub fn emit(nodes: Json) -> Vec<u8> {
        encode(&assemble(nodes.list().iter().filter_map(_item).collect()))
}
