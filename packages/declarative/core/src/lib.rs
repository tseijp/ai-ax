#![no_std]

extern crate alloc;

mod list;

use ai_ax_core_compiler::compile;
use ai_ax_core_executor::{Node, bound, entered, resumed};
use ai_ax_core_share::{Json, Machine, Op, compiled, ops, read};
use alloc::vec::Vec;
use list::{cost, explain};

type Core = Machine<Op, Node>;

fn _stepped(it: &mut Core, kind: usize, given: &[Json]) -> Option<Json> {
        let at = given.first()?.num()? as u32;
        let ask = match (kind, given) {
                (1, [_, Json::Bytes(bytes), input]) => it.enter(at, entered(bytes, input)),
                (2, [_, Json::Bytes(bytes), pc, regs]) => it.enter(at, resumed(bytes, pc.num()? as usize, regs)),
                (3, [_, value @ ..]) => it.answer(at, Ok(value.first().cloned())),
                (4, [_, error]) => it.answer(at, Err(error.text()?.into())),
                _ => return None,
        };
        let woken = it.woken().into_iter().map(Json::from).collect::<Vec<Json>>();
        Some([ask, it.host().writes(), woken.into()].into())
}

fn _asked(kind: usize, given: &[Json]) -> Option<Json> {
        match (kind, given) {
                (0, [items, sides]) => Some(compiled(compile(items, sides))),
                (5, [Json::Bytes(bytes), input]) => bound(bytes, input).map(Json::Bytes),
                (6, [Json::Bytes(bytes)]) => explain(bytes),
                (7, [Json::Bytes(bytes)]) => cost(bytes),
                (8, _) => Some(ops()),
                _ => None,
        }
}

fn _turned(it: &mut Core, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?.items();
        if kind == 9 {
                it.host().settle(given.first()?.text()?);
                return Some(Json::Null);
        }
        if (1..=4).contains(&kind) { _stepped(it, kind, &given) } else { _asked(kind, &given) }
}

ai_ax_core_share::port!(Core, _turned);
