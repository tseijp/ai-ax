use ai_ax_server_ai::{compile, explain, facts, listing, Agent};
use ai_ax_share::{read, Json};
use ai_ax_wasm::compiled;

fn _stepped(it: &mut Agent, kind: usize, given: Json) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(given.items()).ok()?;
        let at = at.num()? as u32;
        match (kind, value) {
                (1, Json::Bytes(bytes)) => Some(it.start(at, &bytes)),
                (2, value) => Some(it.answer(at, Ok(value))),
                (3, error) => Some(it.answer(at, Err(error.text()?.into()))),
                (_, Json::Bytes(bytes)) => Some(it.feed(at, &bytes)),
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

ai_ax_wasm::port!(Agent, _turned);
