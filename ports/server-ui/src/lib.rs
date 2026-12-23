use ai_ax_server_ui_compiler::{explain, facts, Board};
use ai_ax_share::{read, Json};
use ai_ax_wasm::compiled;

fn _turned(it: &mut Board, kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => {
                        let [op, tree] = <[Json; 2]>::try_from(given.items()).ok()?;
                        Some(compiled(it.compile(&op, tree)))
                }
                1 => {
                        it.sync(given);
                        Some(Json::Null)
                }
                2 => if let Json::Bytes(bytes) = given { explain(&bytes) } else { None },
                _ => Some(facts()),
        }
}

ai_ax_wasm::port!(Board, _turned);
