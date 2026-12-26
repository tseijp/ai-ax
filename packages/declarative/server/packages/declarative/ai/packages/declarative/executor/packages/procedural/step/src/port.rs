use crate::step::Talks;
use ai_ax_server_ai_share::{Json, Machine, Op, read};
use alloc::vec::Vec;

type Agent = Machine<Op, Talks>;

fn _turned(it: &mut Agent, kind: usize, input: Vec<u8>) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(read(&mut &*input)?.items()).ok()?;
        let at = at.num()? as u32;
        match (kind, value) {
                (0, Json::Bytes(bytes)) => Some(it.start(at, &bytes)),
                (1, value) => Some(it.answer(at, Ok(Some(value)))),
                (2, error) => Some(it.answer(at, Err(error.text()?.into()))),
                (3, Json::Bytes(bytes)) => Some(it.host().feed(at, &bytes)),
                _ => None,
        }
}

ai_ax_server_ai_share::port!(Agent, _turned);
