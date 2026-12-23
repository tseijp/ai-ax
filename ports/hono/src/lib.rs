use ai_ax_hono::{compile, explain, facts, Door};
use ai_ax_share::{read, Json};

fn _turned(it: &mut Door, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        let part = |at: usize| given.list().get(at);
        let at = || part(0)?.num().map(|it| it as u32);
        match kind {
                0 => Some(Json::Bytes(compile(&given))),
                1 => Some(it.start(at()?, part(1)?)),
                2 => Some(it.answer(at()?, Ok(part(1).cloned()))),
                3 => Some(it.answer(at()?, Err(part(1)?.text()?.into()))),
                4 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                _ => Some(facts()),
        }
}

ai_ax_wasm::port!(Door, _turned);
