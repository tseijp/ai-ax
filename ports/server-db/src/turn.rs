use ai_ax_server_db::{explain, listing, ops, Session};
use ai_ax_share::{read, Json};
use ai_ax_wasm::compiled;

pub(crate) fn turned(it: &mut Session, kind: usize, input: Vec<u8>) -> Option<Json> {
        if kind == 1 {
                return Some(it.run(input));
        }
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(it.compile(given.list()))),
                2 => Some(it.start(given.list())),
                3 => Some(it.answer(Ok(given))),
                4 => Some(it.answer(Err(given.text()?.into()))),
                5 => Some(it.machine().changes()),
                6 => Some(listing()),
                7 => Some(it.machine().pages().stat()),
                8 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                _ => Some(ops()),
        }
}
