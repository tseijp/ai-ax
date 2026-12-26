use crate::parse::{KINDS, parse};
use crate::plan::plan;
use ai_ax_hono_share::{Json, Op, assemble, encode, explained, ops, read, shown};
use alloc::vec::Vec;

fn _compile(facts: &Json) -> Vec<u8> {
        encode(&assemble(plan(&parse(facts))))
}

fn _sample(kind: &str) -> Json {
        let path = match kind {
                "auth" => "/api/auth/session",
                "mcp" => "/mcp",
                "hook.open" => "/open",
                "hook" => "/hook",
                "party" => "/parties/main/room",
                "asset" => "/assets/pass.wasm",
                _ => "/",
        };
        let hooks = [["/open".into(), true.into()].into(), ["/hook".into(), false.into()].into()];
        let flags = [("isUpgrade", (kind == "party").into()), ("isOpen", true.into()), ("isOwned", true.into())];
        let words = [("method", "GET"), ("path", path), ("raw", path), ("endpoint", "/mcp"), ("binding", "main")];
        let words = words.map(|it| (it.0, Json::word(it.1)));
        let rows = words.into_iter().chain(flags).chain([("hooks", hooks.into())]);
        Json::Map(rows.map(|it| (it.0.into(), it.1)).collect())
}

fn _facts() -> Json {
        let one = |kind: &'static str| (kind.into(), shown::<Op>(Some(_compile(&_sample(kind))), &[]));
        Json::map([("OPS", ops()), ("listing", Json::Map(KINDS.into_iter().map(one).collect()))])
}

fn _turned(_: &mut (), kind: usize, input: Vec<u8>) -> Option<Json> {
        let given = read(&mut &*input)?;
        match kind {
                0 => Some(Json::Bytes(_compile(&given))),
                1 => explained::<Op>(&given),
                _ => Some(_facts()),
        }
}

ai_ax_hono_share::port!((), _turned);
