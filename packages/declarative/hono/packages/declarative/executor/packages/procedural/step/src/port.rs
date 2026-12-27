use crate::gate::Gate;
use ai_ax_hono_share::{Json, Machine, Op, read};
use alloc::vec::Vec;

type Door = Machine<Op, Gate>;

fn _turned(it: &mut Door, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?.items();
        let at = given.first()?.num()? as u32;
        match (kind, &*given) {
                (0, [_, Json::Bytes(bytes)]) => Some(it.start(at, bytes)),
                (1, [_, value @ ..]) => Some(it.answer(at, Ok(value.first().cloned()))),
                (2, [_, error]) => Some(it.answer(at, Err(error.text()?.into()))),
                _ => None,
        }
}

ai_ax_hono_share::port!(Door, _turned);
