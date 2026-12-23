use ai_ax_core::{bound, compile, cost, explain, ops, Core};
use ai_ax_share::{read, Json};
use ai_ax_wasm::compiled;

fn _stepped(it: &mut Core, kind: usize, given: &[Json]) -> Option<Json> {
        let at = given.first()?.num()? as u32;
        match (kind, given) {
                (1, [_, Json::Bytes(bytes), input]) => Some(it.start(at, bytes, input)),
                (2, [_, Json::Bytes(bytes), pc, regs]) => Some(it.resume(at, bytes, pc.num()? as usize, regs)),
                (3, [_, value @ ..]) => Some(it.answer(at, Ok(value.first().cloned()))),
                (4, [_, error]) => Some(it.answer(at, Err(error.text()?.into()))),
                _ => None,
        }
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
                it.settle(given.first()?.text()?);
                return Some(Json::Null);
        }
        if (1..=4).contains(&kind) { _stepped(it, kind, &given) } else { _asked(kind, &given) }
}

ai_ax_wasm::port!(Core, _turned);
