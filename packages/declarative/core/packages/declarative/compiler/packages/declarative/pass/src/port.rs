use crate::list::{cost, explain};
use crate::{bound, compile};
use ai_ax_core_share::{Json, compiled, ops, read};
use alloc::vec::Vec;

fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<Json> {
        match (kind, &*read(&mut &*input)?.items()) {
                (0, [items, sides]) => Some(compiled(compile(items, sides))),
                (1, [Json::Bytes(bytes)]) => explain(bytes),
                (2, [Json::Bytes(bytes)]) => cost(bytes),
                (3, _) => Some(ops()),
                (4, [Json::Bytes(bytes), input]) => bound(bytes, input).map(Json::Bytes),
                _ => None,
        }
}

ai_ax_core_share::port!((), _turned);
