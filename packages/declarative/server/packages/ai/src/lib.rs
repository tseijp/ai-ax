#![no_std]

extern crate alloc;

mod list;

use ai_ax_server_ai_compiler::compile;
use ai_ax_server_ai_executor::Talks;
use ai_ax_server_ai_share::{Json, Machine, Op, compiled, read};
use alloc::vec::Vec;
use list::{explain, facts, listing};

type Agent = Machine<Op, Talks>;

fn _stepped(it: &mut Agent, kind: usize, given: Json) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(given.items()).ok()?;
        let at = at.num()? as u32;
        match (kind, value) {
                (1, Json::Bytes(bytes)) => Some(it.start(at, &bytes)),
                (2, value) => Some(it.answer(at, Ok(Some(value)))),
                (3, error) => Some(it.answer(at, Err(error.text()?.into()))),
                (_, Json::Bytes(bytes)) => Some(it.host().feed(at, &bytes)),
                _ => None,
        }
}

fn _turned(it: &mut Agent, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(compile(&given))),
                1..=4 => _stepped(it, kind, given),
                5 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                6 => Some(facts()),
                _ => Some(listing()),
        }
}

ai_ax_server_ai_share::port!(Agent, _turned);
