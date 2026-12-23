use ai_ax_server_r2::{compile, explain, facts, fitting, listing, normalize, Drive};
use ai_ax_share::{read, Json};
use ai_ax_wasm::compiled;

fn _stepped(it: &mut Drive, kind: usize, given: Json) -> Option<Json> {
        let [at, value] = <[Json; 2]>::try_from(given.items()).ok()?;
        let at = at.num()? as u32;
        match (kind, value) {
                (1, Json::Bytes(bytes)) => Some(it.start(at, &bytes)),
                (2, value) => Some(it.answer(at, Ok(value))),
                (3, error) => Some(it.answer(at, Err(error.text()?.into()))),
                _ => None,
        }
}

fn _turned(it: &mut Drive, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(compiled(compile(&given))),
                1..=3 => _stepped(it, kind, given),
                4 => {
                        it.sync(&given);
                        Some(Json::Null)
                }
                5 => Some(it.changes()),
                6 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                7 => Some(normalize(given.text().unwrap_or("")).into()),
                8 => Some(facts()),
                9 => Some(listing()),
                _ => Some(fitting(given.part("0"), given.str("1"))),
        }
}

ai_ax_wasm::port!(Drive, _turned);
